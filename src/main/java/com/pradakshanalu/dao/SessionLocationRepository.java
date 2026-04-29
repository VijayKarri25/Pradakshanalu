package com.pradakshanalu.dao;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.pradakshanalu.model.SessionLocation;

@Repository
public interface SessionLocationRepository extends JpaRepository<SessionLocation, Long>, JpaSpecificationExecutor<SessionLocation> {

    List<SessionLocation> findBySessionIdOrderByCapturedAtAsc(Long sessionId);
    
    @Query("SELECT sl FROM SessionLocation sl JOIN FETCH sl.session "
            + "WHERE sl.session.id = :sessionId ORDER BY sl.capturedAt ASC")
    List<SessionLocation> findBySessionIdWithSession(@Param("sessionId") Long sessionId);
    
    @Query("SELECT sl FROM SessionLocation sl WHERE sl.session.id = :sessionId AND sl.roundNumber = :round ORDER BY sl.capturedAt ASC")
    List<SessionLocation> findBySessionIdAndRoundNumber(@Param("sessionId") Long sessionId, @Param("round") int round);
    
    void deleteBySessionId(Long sessionId);
}