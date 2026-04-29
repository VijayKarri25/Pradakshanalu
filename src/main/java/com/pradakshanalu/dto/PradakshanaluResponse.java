package com.pradakshanalu.dto;

import com.pradakshanalu.model.GodSong;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PradakshanaluResponse {
    
    private Integer currentRound;
    private Double distanceFromFirstRound;
    private Double distancePerRound;
    private LocalDateTime endTime;
    private Long id;
    private Boolean isActive;
    private Integer numberOfRounds;
    private GodSong selectedGodSong;
    private LocalDateTime startTime;
    private Double totalDistance;
        
}
