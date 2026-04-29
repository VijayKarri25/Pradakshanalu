package com.pradakshanalu.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pradakshanalu.dao.PradakshanaluSessionRepository;
import com.pradakshanalu.dao.SessionLocationRepository;
import com.pradakshanalu.dto.LocationRequest;
import com.pradakshanalu.dto.SessionLocationResponse;
import com.pradakshanalu.exception.BusinessValidationException;
import com.pradakshanalu.model.PradakshanaluSession;
import com.pradakshanalu.model.SessionLocation;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class LocationService {

    private final SessionLocationRepository locationRepo;
    private final PradakshanaluSessionRepository sessionRepo;
    private final DistanceCalculationService distanceCalcService;

    /**
     * Save a new location point for a session
     */

    public SessionLocation saveLocation(Long sessionId, LocationRequest request) {
        PradakshanaluSession session = sessionRepo.findById(sessionId)
                .orElseThrow(() -> new BusinessValidationException("Session not found with id: " + sessionId));

        if (!session.isActive()) {
            throw new BusinessValidationException("Session is not active");
        }

        validateCoordinates(request.getLatitude(), request.getLongitude());

        // SAFE CHECK: Prevent NullPointerException if getCurrentRound is somehow null
        int currentRound = session.getCurrentRound() != null ? session.getCurrentRound() : 0;

        SessionLocation location = SessionLocation.builder()
                .session(session)
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .capturedAt(LocalDateTime.now())
                .roundNumber(currentRound + 1)
                .accuracy(request.getAccuracy() != null ? request.getAccuracy() : 0.0)
                .build();

        log.debug("Saved location for session {}: lat={}, lon={}", sessionId, request.getLatitude(), request.getLongitude());

        return locationRepo.save(location);
    }

    /**
     * Save location with explicit round number
     */
    public SessionLocation saveLocationForRound(Long sessionId, int roundNumber, LocationRequest request) {
        PradakshanaluSession session = sessionRepo.findById(sessionId)
                .orElseThrow(() -> new BusinessValidationException("Session not found with id: " + sessionId));

        validateCoordinates(request.getLatitude(), request.getLongitude());

        SessionLocation location = SessionLocation.builder()
                .session(session)
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .capturedAt(LocalDateTime.now())
                .roundNumber(roundNumber)
                .accuracy(request.getAccuracy() != null ? request.getAccuracy() : 0.0)
                .build();

        return locationRepo.save(location);
    }

    /**
     * Get all locations for a session
     */
    @Transactional(readOnly = true)
    public List<SessionLocation> getSessionLocations(Long sessionId) {
        if (!sessionRepo.existsById(sessionId)) {
            throw new BusinessValidationException("Session not found with id: " + sessionId);
        }
        return locationRepo.findBySessionIdOrderByCapturedAtAsc(sessionId);
    }

    /**
     * Get locations for a specific round
     */
    @Transactional(readOnly = true)
    public List<SessionLocation> getRoundLocations(Long sessionId, int roundNumber) {
        return locationRepo.findBySessionIdAndRoundNumber(sessionId, roundNumber);
    }

    /**
     * Complete a round and calculate distance
     */
    public double completeRound(Long sessionId, int roundNumber) {
        double roundDistance = distanceCalcService.calculateRoundDistance(sessionId, roundNumber);
        double directDistance = distanceCalcService.calculateDirectRoundDistance(sessionId, roundNumber);
        
        log.info("Round {} completed for session {}: path={}, direct={}", 
                roundNumber, sessionId, roundDistance, directDistance);
        
        return roundDistance;
    }

    /**
     * Delete all locations for a session
     */
    public void deleteSessionLocations(Long sessionId) {
        locationRepo.deleteBySessionId(sessionId);
        log.info("Deleted all locations for session {}", sessionId);
    }

    private void validateCoordinates(double latitude, double longitude) {
        if (latitude < -90 || latitude > 90) {
            throw new BusinessValidationException("Latitude must be between -90 and 90");
        }
        if (longitude < -180 || longitude > 180) {
            throw new BusinessValidationException("Longitude must be between -180 and 180");
        }
    }
}