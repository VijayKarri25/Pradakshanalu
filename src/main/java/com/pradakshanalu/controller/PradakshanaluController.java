package com.pradakshanalu.controller;

import java.util.List;

import com.pradakshanalu.dto.PradakshanaluResponse;
import com.pradakshanalu.service.PradakshanaluService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pradakshanalu")
@CrossOrigin(origins = "http://localhost:5173")
@Tag(name = "Pradakshanalu", description = "Session management APIs")
public class PradakshanaluController {
    
    private final PradakshanaluService pradakshanaluService;
    
    public PradakshanaluController(PradakshanaluService pradakshanaluService) {
        this.pradakshanaluService = pradakshanaluService;
    }
    
    @Operation(summary = "Start a new Pradakshanalu session")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Session created successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input")
    })
    @PostMapping("/start")
    public ResponseEntity<?> startSession(@Valid @RequestBody com.pradakshanalu.dto.PradakshanaluRequest request) {
        try {
            PradakshanaluResponse response = pradakshanaluService.createSession(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Failed to start session: " + e.getMessage());
        }
    }
    
    @Operation(summary = "Complete a session")
    @PutMapping("/{id}/complete")
    public ResponseEntity<?> completeSession(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(pradakshanaluService.completeSession(id));
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @Operation(summary = "Update current round")
    @PutMapping("/{id}/round")
    public ResponseEntity<?> updateRound(@PathVariable Long id, @RequestParam Integer round) {
        try {
            return ResponseEntity.ok(pradakshanaluService.updateRound(id, round));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @Operation(summary = "Get active sessions")
    @GetMapping("/active")
    public ResponseEntity<List<PradakshanaluResponse>> getActiveSessions() {
        return ResponseEntity.ok(pradakshanaluService.getActiveSessions());
    }
    
    @Operation(summary = "Get all sessions")
    @GetMapping
    public ResponseEntity<List<PradakshanaluResponse>> getAllSessions() {
        return ResponseEntity.ok(pradakshanaluService.getAllSessions());
    }
    
    @Operation(summary = "Get all sessions (paginated)")
    @GetMapping("/page")
    public ResponseEntity<List<PradakshanaluResponse>> getAllSessionsPaginated(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        @RequestParam(defaultValue = "startTime") String sortBy,
        @RequestParam(defaultValue = "DESC") Sort.Direction direction) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));
        return ResponseEntity.ok(pradakshanaluService.getAllSessions(pageable));
    }
    
    @Operation(summary = "Get session by ID")
    @GetMapping("/{id}")
    public ResponseEntity<?> getSession(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(pradakshanaluService.getSession(id));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @Operation(summary = "Get current user's sessions")
    @GetMapping("/my-sessions")
    public ResponseEntity<List<PradakshanaluResponse>> getMySessions() {
        return ResponseEntity.ok(pradakshanaluService.getUserSessions());
    }
}