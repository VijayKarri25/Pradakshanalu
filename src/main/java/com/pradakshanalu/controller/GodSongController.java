package com.pradakshanalu.controller;

import java.time.DayOfWeek;
import java.util.List;

import com.pradakshanalu.dto.GodSongResponse;
import com.pradakshanalu.model.GodSong;
import com.pradakshanalu.service.GodSongService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/god-songs")
@CrossOrigin(origins = "http://localhost:5173")
@Tag(name = "God Songs", description = "Devotional song management APIs")
public class GodSongController {
    
    private final GodSongService godSongService;
    
    public GodSongController(GodSongService godSongService) {
        this.godSongService = godSongService;
    }

    @Operation(summary = "Get all songs")
    @GetMapping
    public ResponseEntity<List<GodSongResponse>> getAllSongs() {
        return ResponseEntity.ok(godSongService.getAllSongs());
    }

    @Operation(summary = "Get today's songs based on day of week")
    @GetMapping("/today")
    public ResponseEntity<List<GodSongResponse>> getTodaysSongs() {
        return ResponseEntity.ok(godSongService.getTodaysSongs());
    }

    @Operation(summary = "Get songs by day of week")
    @GetMapping("/day/{dayOfWeek}")
    public ResponseEntity<List<GodSongResponse>> getSongsByDayOfWeek(
            @PathVariable DayOfWeek dayOfWeek) {
        return ResponseEntity.ok(godSongService.getSongsByDayOfWeek(dayOfWeek));
    }
   
    @Operation(summary = "Get song by ID")
    @GetMapping("/{id}")
    public ResponseEntity<GodSongResponse> getSongById(@PathVariable Long id) {
        return ResponseEntity.ok(godSongService.getSongById(id));
    }
    
    @Operation(summary = "Search songs by god name")
    @GetMapping("/search")
    public ResponseEntity<List<GodSongResponse>> getSongsByGodName(@RequestParam String godName) {
        return ResponseEntity.ok(godSongService.getSongsByGodName(godName));
    }

    @Operation(summary = "Create a new song")
    @PostMapping
    public ResponseEntity<GodSongResponse> createSong(@Valid @RequestBody GodSong song) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(godSongService.saveSong(song));
    }
    
    @Operation(summary = "Update a song")
    @PutMapping("/{id}")
    public ResponseEntity<GodSongResponse> updateSong(
            @PathVariable Long id, 
            @Valid @RequestBody GodSong song) {
        return ResponseEntity.ok(godSongService.updateSong(id, song));
    }
    
    @Operation(summary = "Delete a song")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSong(@PathVariable Long id) {
        godSongService.deleteSong(id);
        return ResponseEntity.noContent().build();
    }
}