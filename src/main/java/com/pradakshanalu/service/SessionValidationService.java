package com.pradakshanalu.service;

import org.springframework.stereotype.Service;

import com.pradakshanalu.dto.LocationRequest;
import com.pradakshanalu.dto.PradakshanaluRequest;
import com.pradakshanalu.exception.BusinessValidationException;

@Service
public class SessionValidationService {
    
    public void validateSessionCreation(PradakshanaluRequest request) {
        if (request.getDistancePerRound() == null || request.getDistancePerRound() <= 0) {
            throw new BusinessValidationException("Distance per round must be positive");
        }
        
        if (request.getDistancePerRound() > 10000) {
            throw new BusinessValidationException("Distance per round cannot exceed 10km for safety");
        }
        
        if (request.getNumberOfRounds() == null || request.getNumberOfRounds() < 1) {
            throw new BusinessValidationException("Number of rounds must be at least 1");
        }
        
        if (request.getNumberOfRounds() > 108) {
            throw new BusinessValidationException("Maximum 108 rounds allowed");
        }
    }
    
    public void validateLocationUpdate(Long sessionId, LocationRequest request) {
        if (sessionId == null || sessionId <= 0) {
            throw new BusinessValidationException("Invalid session ID");
        }
        
        // Validate location is within reasonable bounds (India approximately)
        if (request.getLatitude() < 6.0 || request.getLatitude() > 37.0) {
            throw new BusinessValidationException("Latitude appears to be outside reasonable bounds");
        }
        
        if (request.getLongitude() < 68.0 || request.getLongitude() > 97.0) {
            throw new BusinessValidationException("Longitude appears to be outside reasonable bounds");
        }
        
        // Validate GPS accuracy if provided
        if (request.getAccuracy() != null && request.getAccuracy() > 100) {
            throw new BusinessValidationException("GPS accuracy is too low. Please ensure you have a good GPS signal.");
        }
    }
}