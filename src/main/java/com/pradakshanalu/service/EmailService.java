package com.pradakshanalu.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import com.pradakshanalu.dto.SessionSummary;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class EmailService {
    
    @Autowired(required = false) // Made optional so app starts without mail config
    private JavaMailSender mailSender;
    
    @Async
    public void sendSessionCompletionEmail(String to, SessionSummary summary) {
        // If mail sender is not configured, just log and return
        if (mailSender == null) {
            log.warn("Mail sender is not configured. Skipping email to: {}", to);
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject("Congratulations! Pradakshanalu Session Completed");
            message.setText(String.format(
                "You have successfully completed your Pradakshanalu session!\n\n" +
                "Rounds completed: %d\n" +
                "Total distance: %.2f meters\n" +
                "Duration: %s\n\n" +
                "Keep up the devotion! ",
                summary.getCompletedRounds(),
                summary.getTotalDistance(),
                summary.getDuration()
            ));
            
            mailSender.send(message);
            log.info("Session completion email sent to: {}", to);
        } catch (Exception e) {
            log.error("Failed to send email to: {}", to, e);
        }
    }
}