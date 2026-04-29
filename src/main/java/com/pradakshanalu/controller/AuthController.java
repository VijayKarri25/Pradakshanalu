package com.pradakshanalu.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.pradakshanalu.dao.AuthorityRepository;
import com.pradakshanalu.dao.UserRepository;
import com.pradakshanalu.dto.AuthRequest;
import com.pradakshanalu.dto.AuthResponse;
import com.pradakshanalu.dto.ForgotPasswordRequest;
import com.pradakshanalu.dto.RegisterRequest;
import com.pradakshanalu.dto.ResetPasswordRequest;
import com.pradakshanalu.model.Authority;
import com.pradakshanalu.model.User;
import com.pradakshanalu.service.PasswordResetService;
import com.pradakshanalu.util.JWTService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
@Tag(name = "Authentication", description = "Authentication & User Management APIs")
@RequiredArgsConstructor // <-- SAFEST WAY: Prevents NPEs by making all dependencies final and required in constructor
public class AuthController {

    // All fields are 'final'. Spring guarantees they are injected and NEVER null.
    private final AuthenticationManager authenticationManager;
    private final JWTService jwtService;
    private final UserRepository userRepository;
    private final AuthorityRepository authorityRepository;
    private final PasswordEncoder passwordEncoder;
    private final PasswordResetService passwordResetService;

    @Operation(summary = "Login to get JWT Token")
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
        // If authentication fails, Spring throws BadCredentialsException BEFORE reaching the next lines.
        // Therefore, 'authentication' is guaranteed to not be null here.
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        // Safe cast: Principal is always UserDetails after successful form login
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        
        // jwtService handles its own internal null checks
        String token = jwtService.generateToken(userDetails.getUsername());

        AuthResponse response = AuthResponse.builder()
                .token(token)
                .email(userDetails.getUsername())
                .build();

        return ResponseEntity.ok(response);
    }

    @Operation(summary = "Register a new user")
    @PostMapping("/register")
    public ResponseEntity<String> register(@Valid @RequestBody RegisterRequest request) {
        // Defensive check: Although @NotBlank enforces this, double-checking prevents DB unique constraint ugly errors
        if (userRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest().body("Email is already registered.");
        }
        if (userRepository.existsByUsername(request.getUsername())) {
            return ResponseEntity.badRequest().body("Username is already taken.");
        }

        // Safely handle username fallback
        String finalUsername = (request.getUsername() != null && !request.getUsername().isBlank()) 
                ? request.getUsername() 
                : request.getEmail().split("@")[0];

        User user = User.builder()
                .username(finalUsername)
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword())) // Encoded before saving
                .enabled(true)
                .build();

        // Safe to call add() because @Builder.Default initializes the list in User.java
        Authority authority = Authority.builder()
                .role("ROLE_USER")
                .user(user)
                .build();
        user.getAuthorities().add(authority);

        userRepository.save(user);

        return ResponseEntity.ok("User registered successfully. Please login.");
    }

    @Operation(summary = "Request a password reset token (Sent to Eclipse Console for now)")
    @PostMapping("/forgot-password")
    public ResponseEntity<String> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        passwordResetService.generateResetToken(request);
        // Always return 200 OK to prevent malicious users from guessing which emails exist in our DB
        return ResponseEntity.ok("If an account exists with this email, a reset token has been generated.");
    }

    @Operation(summary = "Reset password using the token")
    @PostMapping("/reset-password")
    public ResponseEntity<String> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        passwordResetService.resetPassword(request);
        return ResponseEntity.ok("Password reset successfully. You can now login.");
    }
}