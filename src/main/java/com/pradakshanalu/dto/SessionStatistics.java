package com.pradakshanalu.dto;

import java.time.Duration;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SessionStatistics {
    private Double totalDistance;
    private Double averageSpeed; // meters per second
    private Duration duration;
    private Double completionPercentage;
    private Integer roundsCompleted;
    private Double averageRoundDistance;
    private Double shortestRoundDistance;
    private Double longestRoundDistance;
}
