package com.pradakshanalu.dto;

import java.time.Duration;
import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SessionSummary {
    private Long id;
    private Integer numberOfRounds;
    private Integer currentRound;
    private Integer completedRounds;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Boolean active;
    private Double totalDistance;
    private Double distancePerRound;
    private String godSongName;
    private String godName;
    private Duration duration;
}