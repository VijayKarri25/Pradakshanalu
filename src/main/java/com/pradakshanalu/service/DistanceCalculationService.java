package com.pradakshanalu.service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pradakshanalu.dao.PradakshanaluSessionRepository;
import com.pradakshanalu.dao.SessionLocationRepository;
import com.pradakshanalu.dto.RoundCompletionValidation;
import com.pradakshanalu.dto.RoundDistance;
import com.pradakshanalu.dto.SessionStatistics;
import com.pradakshanalu.model.PradakshanaluSession;
import com.pradakshanalu.model.SessionLocation;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor // <-- THIS IS CRITICAL FOR INJECTING locationRepo
@Transactional(readOnly = true)
public class DistanceCalculationService {

    private static final double EARTH_RADIUS_METERS = 6371000.0;
    private static final double VARIATION_THRESHOLD_METERS = 1.0; // Remove 1 metre variation
    
    private final SessionLocationRepository locationRepo; // <-- INJECTED VIA CONSTRUCTOR
    private final PradakshanaluSessionRepository sessionRepo;

    /**
     * Calculate distance between two GPS coordinates using Haversine formula
     */
    public double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        double lat1Rad = Math.toRadians(lat1);
        double lat2Rad = Math.toRadians(lat2);
        double deltaLat = Math.toRadians(lat2 - lat1);
        double deltaLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2)
                + Math.cos(lat1Rad) * Math.cos(lat2Rad)
                * Math.sin(deltaLon / 2) * Math.sin(deltaLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return EARTH_RADIUS_METERS * c;
    }

    /**
     * Calculates speed between two GPS points in meters per second (m/s)
     */
    public double calculateSpeed(SessionLocation loc1, SessionLocation loc2) {
        if (loc1.getCapturedAt() == null || loc2.getCapturedAt() == null) return 0.0;
        
        double distance = calculateDistance(loc1.getLatitude(), loc1.getLongitude(), 
                                           loc2.getLatitude(), loc2.getLongitude());
        long timeDiffSeconds = Duration.between(loc1.getCapturedAt(), loc2.getCapturedAt()).getSeconds();
        
        if (timeDiffSeconds <= 0) return 0.0; 
        return distance / timeDiffSeconds;
    }

    /**
     * Filters out "Paused" locations where the user was standing still.
     */
    public double calculateActiveMovingDistance(List<SessionLocation> locations) {
        if (locations == null || locations.size() < 2) return 0.0;

        List<SessionLocation> smoothedPoints = smoothGpsPoints(locations, VARIATION_THRESHOLD_METERS);
        double totalActiveDistance = 0.0;

        for (int i = 1; i < smoothedPoints.size(); i++) {
            double speed = calculateSpeed(smoothedPoints.get(i - 1), smoothedPoints.get(i));
            
            // If moving faster than 0.5 m/s, count the distance
            if (speed > 0.5) {
                totalActiveDistance += calculateDistance(
                        smoothedPoints.get(i - 1).getLatitude(), smoothedPoints.get(i - 1).getLongitude(),
                        smoothedPoints.get(i).getLatitude(), smoothedPoints.get(i).getLongitude()
                );
            }
        }
        return totalActiveDistance;
    }

    /**
     * STRICT VALIDATION: Did the user actually complete the round properly?
     */
    public RoundCompletionValidation validateRoundCompletion(Long sessionId, int roundNumber, Double expectedDistance) {
        // Safety check if expectedDistance is somehow null
        if (expectedDistance == null) expectedDistance = 0.0;

        List<SessionLocation> locations = locationRepo.findBySessionIdAndRoundNumber(sessionId, roundNumber);
        
        if (locations == null || locations.size() < 2) {
            return new RoundCompletionValidation(false, "Not enough location data. Keep walking!", 0.0, 0.0);
        }

        SessionLocation start = locations.get(0);
        SessionLocation current = locations.get(locations.size() - 1);

        // 1. Calculate TRUE active moving distance (ignores pauses and 1m jitter)
        double actualPathDistance = calculateActiveMovingDistance(locations);
        
        // 2. Calculate how far they are RIGHT NOW from the starting coordinate
        double distanceToStart = calculateDistance(
                start.getLatitude(), start.getLongitude(),
                current.getLatitude(), current.getLongitude()
        );

        double minimumAcceptableDistance = expectedDistance * 0.85;
        double maximumGeofenceRadius = 15.0; 

        if (actualPathDistance < minimumAcceptableDistance) {
            return new RoundCompletionValidation(false, 
                String.format("Keep walking! Covered %.1fm, need at least %.1fm.", actualPathDistance, minimumAcceptableDistance), 
                actualPathDistance, distanceToStart);
        }

        if (distanceToStart > maximumGeofenceRadius) {
            return new RoundCompletionValidation(false, 
                String.format("Almost there! You are %.1fm away from the start point. Please return to start.", distanceToStart), 
                actualPathDistance, distanceToStart);
        }

        return new RoundCompletionValidation(true, "Round completed successfully!", actualPathDistance, distanceToStart);
    }

    /**
     * Calculate total distance for a round with 1-metre variation removal
     */
    public double calculateRoundDistance(Long sessionId, int roundNumber) {
        List<SessionLocation> locations = locationRepo.findBySessionIdAndRoundNumber(sessionId, roundNumber);
        if (locations == null || locations.size() < 2) return 0.0;

        List<SessionLocation> smoothedPoints = smoothGpsPoints(locations, VARIATION_THRESHOLD_METERS);
        double totalDistance = 0.0;
        for (int i = 1; i < smoothedPoints.size(); i++) {
            totalDistance += calculateDistance(
                    smoothedPoints.get(i - 1).getLatitude(), smoothedPoints.get(i - 1).getLongitude(),
                    smoothedPoints.get(i).getLatitude(), smoothedPoints.get(i).getLongitude()
            );
        }
        return totalDistance;
    }

    /**
     * Calculate direct distance from round start to round end
     */
    public double calculateDirectRoundDistance(Long sessionId, int roundNumber) {
        List<SessionLocation> locations = locationRepo.findBySessionIdAndRoundNumber(sessionId, roundNumber);
        if (locations == null || locations.size() < 2) return 0.0;

        SessionLocation start = locations.get(0);
        SessionLocation end = locations.get(locations.size() - 1);
        return calculateDistance(start.getLatitude(), start.getLongitude(), end.getLatitude(), end.getLongitude());
    }

    /**
     * Get distance breakdown for each round
     */
    public List<RoundDistance> getRoundDistances(Long sessionId) {
        PradakshanaluSession session = sessionRepo.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found"));
        List<RoundDistance> roundDistances = new ArrayList<>();
        
        for (int round = 1; round <= session.getCurrentRound(); round++) {
            double pathDistance = calculateRoundDistance(sessionId, round);
            double directDistance = calculateDirectRoundDistance(sessionId, round);
            
            roundDistances.add(RoundDistance.builder()
                    .roundNumber(round)
                    .pathDistance(pathDistance)
                    .directDistance(directDistance)
                    .deviation(Math.abs(pathDistance - directDistance))
                    .build());
        }
        return roundDistances;
    }

    /**
     * Smooth GPS points using Ramer-Douglas-Peucker algorithm
     */
    private List<SessionLocation> smoothGpsPoints(List<SessionLocation> points, double epsilon) {
        if (points.size() <= 2) return points;

        double maxDist = 0;
        int maxIndex = 0;
        SessionLocation first = points.get(0);
        SessionLocation last = points.get(points.size() - 1);

        for (int i = 1; i < points.size() - 1; i++) {
            double dist = perpendicularDistance(points.get(i), first, last);
            if (dist > maxDist) {
                maxDist = dist;
                maxIndex = i;
            }
        }

        if (maxDist > epsilon) {
            List<SessionLocation> left = smoothGpsPoints(points.subList(0, maxIndex + 1), epsilon);
            List<SessionLocation> right = smoothGpsPoints(points.subList(maxIndex, points.size()), epsilon);
            List<SessionLocation> result = new ArrayList<>(left);
            result.addAll(right.subList(1, right.size()));
            return result;
        } else {
            List<SessionLocation> result = new ArrayList<>();
            result.add(first);
            result.add(last);
            return result;
        }
    }

    private double perpendicularDistance(SessionLocation point, SessionLocation lineStart, SessionLocation lineEnd) {
        double x0 = point.getLatitude();
        double y0 = point.getLongitude();
        double x1 = lineStart.getLatitude();
        double y1 = lineStart.getLongitude();
        double x2 = lineEnd.getLatitude();
        double y2 = lineEnd.getLongitude();

        double numerator = Math.abs((y2 - y1) * x0 - (x2 - x1) * y0 + x2 * y1 - y2 * x1);
        double denominator = Math.sqrt(Math.pow(y2 - y1, 2) + Math.pow(x2 - x1, 2));
        return (numerator / denominator) * 111320; 
    }

    /**
     * Get complete session statistics
     */
    public SessionStatistics getSessionStatistics(Long sessionId) {
        PradakshanaluSession session = sessionRepo.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found"));
        List<SessionLocation> locations = locationRepo.findBySessionIdOrderByCapturedAtAsc(sessionId);
        
        if (locations.isEmpty()) {
            return SessionStatistics.builder()
                    .totalDistance(0.0).averageSpeed(0.0).duration(Duration.ZERO)
                    .completionPercentage(0.0).roundsCompleted(0).averageRoundDistance(0.0)
                    .shortestRoundDistance(0.0).longestRoundDistance(0.0).build();
        }

        List<SessionLocation> smoothedPoints = smoothGpsPoints(locations, VARIATION_THRESHOLD_METERS);
        double totalDistance = 0.0;
        for (int i = 1; i < smoothedPoints.size(); i++) {
            totalDistance += calculateDistance(
                    smoothedPoints.get(i - 1).getLatitude(), smoothedPoints.get(i - 1).getLongitude(),
                    smoothedPoints.get(i).getLatitude(), smoothedPoints.get(i).getLongitude()
            );
        }

        LocalDateTime startTime = session.getStartTime();
        LocalDateTime endTime = session.getEndTime() != null ? session.getEndTime() : LocalDateTime.now();
        Duration duration = Duration.between(startTime, endTime);
        double averageSpeed = duration.getSeconds() > 0 ? totalDistance / duration.getSeconds() : 0.0;
        double completionPercentage = session.getNumberOfRounds() > 0 ? (session.getCurrentRound() * 100.0 / session.getNumberOfRounds()) : 0.0;

        List<RoundDistance> roundDistances = getRoundDistances(sessionId);
        double shortestRound = roundDistances.stream().mapToDouble(RoundDistance::getPathDistance).min().orElse(0.0);
        double longestRound = roundDistances.stream().mapToDouble(RoundDistance::getPathDistance).max().orElse(0.0);
        double averageRound = roundDistances.stream().mapToDouble(RoundDistance::getPathDistance).average().orElse(0.0);

        return SessionStatistics.builder()
                .totalDistance(totalDistance).averageSpeed(averageSpeed).duration(duration)
                .completionPercentage(completionPercentage).roundsCompleted(session.getCurrentRound())
                .averageRoundDistance(averageRound).shortestRoundDistance(shortestRound)
                .longestRoundDistance(longestRound).build();
    }
}