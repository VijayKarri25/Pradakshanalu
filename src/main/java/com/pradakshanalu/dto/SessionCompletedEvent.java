package com.pradakshanalu.dto;

import org.springframework.context.ApplicationEvent;

import lombok.Getter;

@Getter
public class SessionCompletedEvent extends ApplicationEvent {
    private final Long sessionId;
    private final Integer totalRounds;
    private final Double totalDistance;
    
    public SessionCompletedEvent(Object source, Long sessionId, 
                                 Integer totalRounds, Double totalDistance) {
        super(source);
        this.sessionId = sessionId;
        this.totalRounds = totalRounds;
        this.totalDistance = totalDistance;
    }
}