package com.pradakshanalu.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pradakshanalu.dto.LocationRequest;
import com.pradakshanalu.dto.RoundDistance;
import com.pradakshanalu.dto.SessionLocationResponse;
import com.pradakshanalu.dto.SessionStatistics;
import com.pradakshanalu.model.SessionLocation;
import com.pradakshanalu.service.DistanceCalculationService;
import com.pradakshanalu.service.LocationService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/location")
@CrossOrigin(origins = "http://localhost:5173")
@Tag(name = "Location", description = "Location tracking APIs")
public class LocationController {

    private final LocationService locationService;
    private final DistanceCalculationService distanceCalcService;

    public LocationController(LocationService locationService, 
                              DistanceCalculationService distanceCalcService) {
        this.locationService = locationService;
        this.distanceCalcService = distanceCalcService;
    }

    @Operation(summary = "Get all locations for a session")
    @GetMapping("/{sessionId}")
    public ResponseEntity<List<SessionLocationResponse>> getSessionLocations(@PathVariable Long sessionId) {
        List<SessionLocation> entities = locationService.getSessionLocations(sessionId);
        // Convert Entities to DTOs to prevent LazyInitializationException
        List<SessionLocationResponse> dtos = entities.stream().map(loc -> 
            SessionLocationResponse.builder()
                .id(loc.getId())
                .latitude(loc.getLatitude())
                .longitude(loc.getLongitude())
                .capturedAt(loc.getCapturedAt())
                .roundNumber(loc.getRoundNumber())
                .accuracy(loc.getAccuracy())
                .build()
        ).collect(java.util.stream.Collectors.toList());
        
        return ResponseEntity.ok(dtos);
    }

    @Operation(summary = "Save a new location point")
    @PostMapping("/{sessionId}")
    public ResponseEntity<SessionLocationResponse> saveLocation(
            @PathVariable Long sessionId,
            @Valid @RequestBody LocationRequest req) {
        
        // Save the entity
        SessionLocation savedLocation = locationService.saveLocation(sessionId, req);
        
        // Convert Entity to DTO before returning to JSON (Fixes the crash!)
        SessionLocationResponse response = SessionLocationResponse.builder()
                .id(savedLocation.getId())
                .latitude(savedLocation.getLatitude())
                .longitude(savedLocation.getLongitude())
                .capturedAt(savedLocation.getCapturedAt())
                .roundNumber(savedLocation.getRoundNumber())
                .accuracy(savedLocation.getAccuracy())
                .build();
                
        return ResponseEntity.ok(response);
    }

    @Operation(summary = "Get distance breakdown per round")
    @GetMapping("/{sessionId}/rounds/distance")
    public ResponseEntity<List<RoundDistance>> getRoundDistances(@PathVariable Long sessionId) {
        return ResponseEntity.ok(distanceCalcService.getRoundDistances(sessionId));
    }

    @Operation(summary = "Get session statistics")
    @GetMapping("/{sessionId}/statistics")
    public ResponseEntity<SessionStatistics> getSessionStatistics(@PathVariable Long sessionId) {
        return ResponseEntity.ok(distanceCalcService.getSessionStatistics(sessionId));
    }
}