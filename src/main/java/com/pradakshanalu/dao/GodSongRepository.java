package com.pradakshanalu.dao;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import com.pradakshanalu.model.GodSong;

@Repository
public interface GodSongRepository extends JpaRepository<GodSong, Long>, JpaSpecificationExecutor<GodSong> {

    List<GodSong> findByGodNameContainingIgnoreCase(String godName);

    List<GodSong> findByDayOfWeek(GodSong.DayOfWeekEnum dayOfWeek);
    
    Optional<GodSong> findBySongNameIgnoreCase(String songName);
    
    List<GodSong> findByGodNameIgnoreCaseAndDayOfWeek(String godName, GodSong.DayOfWeekEnum dayOfWeek);
}