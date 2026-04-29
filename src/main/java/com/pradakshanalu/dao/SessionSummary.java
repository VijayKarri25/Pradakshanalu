package com.pradakshanalu.dao;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface SessionSummary {

	Long getId();
    Integer getNumberOfRounds();
    Integer getCurrentRound();
    LocalDateTime getStartTime();
    Boolean getActive();
    
    @Query("SELECT s.id as id, s.numberOfRounds as numberOfRounds, " +
    	       "s.currentRound as currentRound, s.startTime as startTime, " +
    	       "s.active as active FROM PradakshanaluSession s WHERE s.active = true")
    	List<SessionSummary> findActiveSessionsSummary();
}
