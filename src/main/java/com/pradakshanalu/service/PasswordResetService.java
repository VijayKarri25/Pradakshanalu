package com.pradakshanalu.service;

import java.time.LocalDateTime;
import java.util.UUID;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pradakshanalu.dao.UserRepository;
import com.pradakshanalu.dto.ForgotPasswordRequest;
import com.pradakshanalu.dto.ResetPasswordRequest;
import com.pradakshanalu.exception.BusinessValidationException;
import com.pradakshanalu.model.User;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class PasswordResetService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public void generateResetToken(ForgotPasswordRequest request) {
        if (request.getEmail() == null || request.getEmail().isBlank()) {
            throw new BusinessValidationException("Email cannot be empty");
        }

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BusinessValidationException("If an account exists with this email, a reset link has been generated."));

        String token = UUID.randomUUID().toString();
        user.setResetToken(token);
        user.setResetTokenExpiry(LocalDateTime.now().plusMinutes(15));
        userRepository.save(user);

        log.info("====== PASSWORD RESET TOKEN ======");
        log.info("Email: {}", user.getEmail());
        log.info("Token: {}", token);
        log.info("==================================");
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        if (request.getToken() == null || request.getToken().isBlank()) {
            throw new BusinessValidationException("Token cannot be empty");
        }
        if (request.getNewPassword() == null || request.getNewPassword().length() < 6) {
            throw new BusinessValidationException("Password must be at least 6 characters");
        }

        User user = userRepository.findByResetToken(request.getToken())
                .orElseThrow(() -> new BusinessValidationException("Invalid reset token."));

        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new BusinessValidationException("Reset token has expired. Please request a new one.");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setResetToken(null); 
        user.setResetTokenExpiry(null);
        userRepository.save(user);
        
        log.info("Password successfully reset for user: {}", user.getEmail());
    }
}