package com.pradakshanalu.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PradakshanaluRequest {
    
    @NotNull(message = "Distance per round is required")
    @DecimalMin(value = "0.0", inclusive = false)
    private Double distancePerRound; // in meters
    
    private Long godSongId;
    
    @NotNull(message = "Number of rounds is required")
    @Min(value = 1, message = "Number of rounds must be at least 1")
    private Integer numberOfRounds;
    
}
