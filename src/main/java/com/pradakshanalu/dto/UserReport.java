package com.pradakshanalu.dto;

import java.time.Duration;
import java.util.List;
import java.util.Map;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserReport {
    private Long userId;
    private Integer totalSessions;
    private Integer completedSessions;
    private Double totalDistanceCovered;
    private Integer totalRoundsCompleted;
    private Duration totalTimeSpent;
    private Map<String, Integer> godWiseDistribution;
    private List<SessionSummary> topSessions;
}