package com.pradakshanalu.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SessionLocationResponse {
    private Long id;
    private Double latitude;
    private Double longitude;
    private LocalDateTime capturedAt; 
    private Integer roundNumber;      
    private Double accuracy;          
}