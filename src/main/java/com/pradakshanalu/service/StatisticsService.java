package com.pradakshanalu.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pradakshanalu.dao.PradakshanaluSessionRepository;
import com.pradakshanalu.dto.SessionStatistics;
import com.pradakshanalu.dto.SessionSummary;
import com.pradakshanalu.dto.UserReport;
import com.pradakshanalu.model.PradakshanaluSession;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StatisticsService {
    
    private final PradakshanaluSessionRepository sessionRepo;
    private final DistanceCalculationService distanceCalcService;

    public SessionStatistics getSessionStatistics(Long sessionId) {
        return distanceCalcService.getSessionStatistics(sessionId);
    }
    
    public UserReport generateUserReport(Long userId, LocalDate from, LocalDate to) {
        LocalDateTime startDateTime = from.atStartOfDay();
        LocalDateTime endDateTime = to.plusDays(1).atStartOfDay();
        
        List<PradakshanaluSession> sessions = sessionRepo.findByUserIdAndDateRange(
                userId, startDateTime, endDateTime);
        
        // Calculate aggregates
        int totalSessions = sessions.size();
        int completedSessions = (int) sessions.stream()
                .filter(s -> !s.isActive())
                .count();
        
        double totalDistanceCovered = sessions.stream()
                .mapToDouble(s -> distanceCalcService.getSessionStatistics(s.getId()).getTotalDistance())
                .sum();
        
        int totalRoundsCompleted = sessions.stream()
                .mapToInt(PradakshanaluSession::getCurrentRound)
                .sum();
        
        // God-wise distribution
        Map<String, Integer> godWiseDistribution = sessions.stream()
                .filter(s -> s.getSelectedGodSong() != null)
                .collect(Collectors.groupingBy(
                        s -> s.getSelectedGodSong().getGodName(),
                        Collectors.summingInt(PradakshanaluSession::getCurrentRound)
                ));
        
        // Top sessions (by distance)
        List<SessionSummary> topSessions = sessions.stream()
                .map(this::toSummary)
                .sorted((a, b) -> Double.compare(b.getTotalDistance(), a.getTotalDistance()))
                .limit(5)
                .collect(Collectors.toList());
        
        return UserReport.builder()
                .userId(userId)
                .totalSessions(totalSessions)
                .completedSessions(completedSessions)
                .totalDistanceCovered(totalDistanceCovered)
                .totalRoundsCompleted(totalRoundsCompleted)
                .totalTimeSpent(calculateTotalTime(sessions))
                .godWiseDistribution(godWiseDistribution)
                .topSessions(topSessions)
                .build();
    }
    
    private SessionSummary toSummary(PradakshanaluSession session) {
        SessionStatistics stats = distanceCalcService.getSessionStatistics(session.getId());
        
        return SessionSummary.builder()
                .id(session.getId())
                .numberOfRounds(session.getNumberOfRounds())
                .currentRound(session.getCurrentRound())
                .completedRounds(session.isActive() ? session.getCurrentRound() : session.getNumberOfRounds())
                .startTime(session.getStartTime())
                .endTime(session.getEndTime())
                .active(session.isActive())
                .totalDistance(stats.getTotalDistance())
                .distancePerRound(session.getDistancePerRound())
                .godSongName(session.getSelectedGodSong() != null ? session.getSelectedGodSong().getSongName() : null)
                .godName(session.getSelectedGodSong() != null ? session.getSelectedGodSong().getGodName() : null)
                .duration(stats.getDuration())
                .build();
    }
    
    private java.time.Duration calculateTotalTime(List<PradakshanaluSession> sessions) {
        return sessions.stream()
                .map(s -> {
                    java.time.LocalDateTime end = s.getEndTime() != null ? s.getEndTime() : java.time.LocalDateTime.now();
                    return java.time.Duration.between(s.getStartTime(), end);
                })
                .reduce(java.time.Duration.ZERO, java.time.Duration::plus);
    }
}