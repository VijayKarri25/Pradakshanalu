package com.pradakshanalu.controller;

import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import com.pradakshanalu.dto.LocationRequest;
import com.pradakshanalu.model.SessionLocation;
import com.pradakshanalu.service.LocationService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Controller
@RequiredArgsConstructor
public class LocationWebSocketController {
    
    private final SimpMessagingTemplate messagingTemplate;
    private final LocationService locationService;

    // Frontend sends to: /app/location/{sessionId}
    @MessageMapping("/location/{sessionId}")
    public void handleRealTimeLocationUpdate(
            @DestinationVariable Long sessionId, 
            @Payload LocationRequest location) {
        
        try {
            // 1. Save to database (handles validation, assigns round numbers, smooths GPS)
            SessionLocation savedLocation = locationService.saveLocation(sessionId, location);
            
            // 2. Broadcast to anyone watching this specific session on the map
            // Frontend subscribes to: /topic/session/{sessionId}/location
            messagingTemplate.convertAndSend(
                "/topic/session/" + sessionId + "/location",
                savedLocation
            );
            
        } catch (Exception e) {
            log.error("Failed to process real-time location for session {}: {}", sessionId, e.getMessage());
            
            // Send error back to the specific user's topic
            messagingTemplate.convertAndSend(
                "/topic/session/" + sessionId + "/errors",
                "{\"error\": \"" + e.getMessage() + "\"}"
            );
        }
    }
}