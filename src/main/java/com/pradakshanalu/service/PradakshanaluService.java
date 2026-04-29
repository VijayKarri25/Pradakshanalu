package com.pradakshanalu.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.pradakshanalu.dao.GodSongRepository;
import com.pradakshanalu.dao.PradakshanaluSessionRepository;
import com.pradakshanalu.dao.UserRepository;
import com.pradakshanalu.dto.PradakshanaluRequest;
import com.pradakshanalu.dto.PradakshanaluResponse;
import com.pradakshanalu.dto.RoundCompletionValidation;
import com.pradakshanalu.dto.SessionCompletedEvent;
import com.pradakshanalu.exception.BusinessValidationException;
import com.pradakshanalu.model.GodSong;
import com.pradakshanalu.model.PradakshanaluSession;
import com.pradakshanalu.model.User;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;
import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@Transactional
public class PradakshanaluService {

    private final PradakshanaluSessionRepository sessionRepo;
    private final GodSongRepository songRepo;
    private final UserRepository userRepo;
    private final ApplicationEventPublisher eventPublisher;
    private final DistanceCalculationService distanceCalcService;
    private final SimpMessagingTemplate messagingTemplate;
    
    private final Counter sessionStartCounter;
    private final Counter sessionCompleteCounter;
    private final Timer sessionDurationTimer;
    
    @Autowired
    public PradakshanaluService(
            PradakshanaluSessionRepository sessionRepo,
            GodSongRepository songRepo,
            UserRepository userRepo,
            ApplicationEventPublisher eventPublisher,
            MeterRegistry registry,
            DistanceCalculationService distanceCalcService,
            SimpMessagingTemplate messagingTemplate) {
        this.sessionRepo = sessionRepo;
        this.songRepo = songRepo;
        this.userRepo = userRepo;
        this.eventPublisher = eventPublisher;
        this.distanceCalcService = distanceCalcService;
        this.messagingTemplate = messagingTemplate;
        
        this.sessionStartCounter = Counter.builder("pradakshanalu.sessions.started")
            .description("Total number of sessions started")
            .register(registry);
            
        this.sessionCompleteCounter = Counter.builder("pradakshanalu.sessions.completed")
            .description("Total number of sessions completed")
            .register(registry);
            
        this.sessionDurationTimer = Timer.builder("pradakshanalu.sessions.duration")
            .description("Session duration in seconds")
            .register(registry);
    }

    public PradakshanaluResponse createSession(PradakshanaluRequest request) {
        sessionStartCounter.increment();
        
        if (request.getDistancePerRound() == null || request.getDistancePerRound() <= 0) {
            throw new BusinessValidationException("Distance per round must be positive");
        }
        if (request.getDistancePerRound() > 10000) {
            throw new BusinessValidationException("Distance per round cannot exceed 10km");
        }
        if (request.getNumberOfRounds() == null || request.getNumberOfRounds() < 1) {
            throw new BusinessValidationException("Number of rounds must be at least 1");
        }
        if (request.getNumberOfRounds() > 108) {
            throw new BusinessValidationException("Maximum 108 rounds allowed");
        }
        
        User user = getCurrentUser();
        
        GodSong song = request.getGodSongId() == null
                ? null
                : songRepo.findById(request.getGodSongId())
                    .orElseThrow(() -> new IllegalArgumentException("Invalid song id: " + request.getGodSongId()));

        PradakshanaluSession session = PradakshanaluSession.builder()
                .numberOfRounds(request.getNumberOfRounds())
                .distancePerRound(request.getDistancePerRound())
                .selectedGodSong(song)
                .user(user)
                .currentRound(0)
                .startTime(LocalDateTime.now())
                .active(true)
                .totalDistance(request.getNumberOfRounds() * request.getDistancePerRound())
                .build();

        log.info("Session created: userId={}, rounds={}, distancePerRound={}", 
                user.getId(), request.getNumberOfRounds(), request.getDistancePerRound());
        
        return toResponse(sessionRepo.save(session));
    }

    public PradakshanaluResponse completeSession(Long id) {
        PradakshanaluSession session = getActiveSession(id);
        session.setActive(false);
        session.setEndTime(LocalDateTime.now());
        
        long durationSeconds = java.time.Duration.between(session.getStartTime(), session.getEndTime()).getSeconds();
        sessionDurationTimer.record(durationSeconds, java.util.concurrent.TimeUnit.SECONDS);
        sessionCompleteCounter.increment();
        
        PradakshanaluResponse response = toResponse(sessionRepo.save(session));
        
        eventPublisher.publishEvent(new SessionCompletedEvent(
            this, session.getId(), session.getNumberOfRounds(), 
            session.getTotalDistance()
        ));
        
        // Push real-time session completion to WebSocket
        messagingTemplate.convertAndSend("/topic/session/" + id + "/updates", 
            "{\"status\": \"SESSION_COMPLETED\", \"message\": \"Pradakshanalu completed! Jai Bolo!\"}");
        
        log.info("Session completed: sessionId={}, rounds={}, distance={}", 
                id, session.getNumberOfRounds(), session.getTotalDistance());
        
        return response;
    }

    public PradakshanaluResponse updateRound(Long id, Integer round) {
        PradakshanaluSession session = getActiveSession(id);

        if (round == null || round < 0 || round > session.getNumberOfRounds()) {
            throw new IllegalArgumentException("Invalid round number.");
        }

        int currentRound = session.getCurrentRound() != null ? session.getCurrentRound() : 0;

        // Prevent user from going backwards (e.g. trying to set round back to 1 when on 3)
        if (round <= currentRound) {
            throw new IllegalStateException("Cannot update to a previous or current round.");
        }

        int expectedNextRound = currentRound + 1;
        
        // Ensure user is progressing sequentially (can't jump from round 0 to round 3)
        if (round != expectedNextRound) {
            throw new IllegalStateException("You must complete round " + expectedNextRound + " next.");
        }

        // STRICT VALIDATION: Check if they actually walked the distance and returned to start
        log.debug("Validating completion for round {} of session {}", expectedNextRound, id);
        RoundCompletionValidation validation = distanceCalcService.validateRoundCompletion(
                id, 
                expectedNextRound, 
                session.getDistancePerRound()
        );

        if (!validation.isValid()) {
            // Push real-time rejection to the mobile app via WebSocket
            messagingTemplate.convertAndSend(
                "/topic/session/" + id + "/round-update", 
                String.format("{\"status\": \"REJECTED\", \"message\": \"%s\"}", validation.getMessage().replace("\"", "'"))
            );
            throw new BusinessValidationException(validation.getMessage());
        }
        
        // Push real-time success to the mobile app via WebSocket
        messagingTemplate.convertAndSend(
            "/topic/session/" + id + "/round-update", 
            String.format("{\"status\": \"SUCCESS\", \"round\": %d, \"message\": \"Round %d completed successfully!\"}", expectedNextRound, expectedNextRound)
        );
        
        log.info("Round {} validated successfully for session {}", expectedNextRound, id);

        session.setCurrentRound(round);
        return toResponse(sessionRepo.save(session));
    }

    public List<PradakshanaluResponse> getActiveSessions() {
        return sessionRepo.findByActiveTrue().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<PradakshanaluResponse> getAllSessions() {
        return sessionRepo.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }
    
    public List<PradakshanaluResponse> getAllSessions(Pageable pageable) {
        Page<PradakshanaluSession> page = sessionRepo.findAll(pageable);
        return page.getContent().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public PradakshanaluResponse getSession(Long id) {
        PradakshanaluSession session = sessionRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Session not found with id: " + id));
        return toResponse(session);
    }
    
    public List<PradakshanaluResponse> getUserSessions() {
        User user = getCurrentUser();
        return sessionRepo.findByUserId(user.getId()).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private PradakshanaluSession getActiveSession(Long id) {
        return sessionRepo.findById(id)
                .filter(PradakshanaluSession::isActive)
                .orElseThrow(() -> new IllegalStateException("Active session not found with id: " + id));
    }

    private PradakshanaluResponse toResponse(PradakshanaluSession s) {
        return PradakshanaluResponse.builder()
                .id(s.getId())
                .numberOfRounds(s.getNumberOfRounds())
                .distancePerRound(s.getDistancePerRound())
                .totalDistance(s.getTotalDistance())
                .currentRound(s.getCurrentRound())
                .distanceFromFirstRound(s.getDistanceFromFirstRound())
                .selectedGodSong(s.getSelectedGodSong())
                .startTime(s.getStartTime())
                .endTime(s.getEndTime())
                .isActive(s.isActive())
                .build();
    }
    
    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new IllegalStateException("User not authenticated");
        }
        return userRepo.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalStateException("User not found"));
    }
}