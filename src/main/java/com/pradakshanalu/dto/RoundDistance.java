package com.pradakshanalu.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoundDistance {
    private int roundNumber;
    private double pathDistance;      // Total path distance
    private double directDistance;    // Direct start to end distance
    private double deviation;         // Difference between path and direct
}
