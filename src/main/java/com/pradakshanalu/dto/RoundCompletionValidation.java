package com.pradakshanalu.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoundCompletionValidation {
    private boolean isValid;
    private String message;
    private double actualDistanceCovered;
    private double currentDistanceFromStart;
}