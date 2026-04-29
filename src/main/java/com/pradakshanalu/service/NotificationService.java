package com.pradakshanalu.service;

import java.util.concurrent.CompletableFuture;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class NotificationService {
    
    private final EmailService emailService;
    
    public NotificationService(EmailService emailService) {
        this.emailService = emailService;
    }
    
    @Async
    public CompletableFuture<Void> sendSessionCompletionEmail(String email, 
            com.pradakshanalu.dto.SessionSummary summary) {
        log.info("Sending completion email for session: {}", summary.getId());
        emailService.sendSessionCompletionEmail(email, summary);
        return CompletableFuture.completedFuture(null);
    }
}