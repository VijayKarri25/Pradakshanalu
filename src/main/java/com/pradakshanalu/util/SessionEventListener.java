package com.pradakshanalu.util;

import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

import com.pradakshanalu.dto.SessionCompletedEvent;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
public class SessionEventListener {
    
    @EventListener
    @Async
    public void handleSessionCompleted(SessionCompletedEvent event) {
        log.info("Session {} completed with {} rounds and {} meters distance", 
                event.getSessionId(), event.getTotalRounds(), event.getTotalDistance());
        
        // Additional logic can be added:
        // - Send notification
        // - Update user statistics
        // - Log to analytics
        // - Award badges/achievements
    }
}