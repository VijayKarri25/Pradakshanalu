package com.pradakshanalu.dao;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.pradakshanalu.model.PradakshanaluSession;

@Repository
public interface PradakshanaluSessionRepository extends JpaRepository<PradakshanaluSession, Long>, 
        JpaSpecificationExecutor<PradakshanaluSession> {

    List<PradakshanaluSession> findByActiveTrue();
    
    Page<PradakshanaluSession> findByActiveTrue(Pageable pageable);
    
    List<PradakshanaluSession> findByUserId(Long userId);
    
    List<PradakshanaluSession> findByUserIdAndActiveTrue(Long userId);
    
    @Query("SELECT s FROM PradakshanaluSession s WHERE s.user.id = :userId AND s.startTime BETWEEN :from AND :to")
    List<PradakshanaluSession> findByUserIdAndDateRange(
        @Param("userId") Long userId, 
        @Param("from") java.time.LocalDateTime from, 
        @Param("to") java.time.LocalDateTime to);
    
    long countByUserIdAndActiveFalse(Long userId);
    
    long countByUserId(Long userId);
}