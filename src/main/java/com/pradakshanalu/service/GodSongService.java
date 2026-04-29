package com.pradakshanalu.service;

import java.util.List;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pradakshanalu.dao.GodSongRepository;
import com.pradakshanalu.dto.GodSongResponse;
import com.pradakshanalu.dto.PradakshanaluMapper;
import com.pradakshanalu.model.GodSong;

import jakarta.persistence.EntityNotFoundException;

import java.time.DayOfWeek;

@Service
@Transactional
public class GodSongService {

    private final GodSongRepository godSongRepository;
    private final PradakshanaluMapper mapper;

    public GodSongService(GodSongRepository godSongRepository, PradakshanaluMapper mapper) {
        this.godSongRepository = godSongRepository;
        this.mapper = mapper;
    }

    @Cacheable(value = "godSongs", key = "#id")
    public GodSongResponse getSongById(Long id) {
        return godSongRepository.findById(id)
            .map(mapper::toGodSongResponse)
            .orElseThrow(() -> new EntityNotFoundException("Song not found with id: " + id));
    }

    @Cacheable(value = "godSongsByGod", key = "#godName")
    public List<GodSongResponse> getSongsByGodName(String godName) {
        return mapper.toGodSongResponseList(godSongRepository.findByGodNameContainingIgnoreCase(godName));
    }

    @Cacheable(value = "godSongsByDay", key = "#dayOfWeek.name()")
    public List<GodSongResponse> getSongsByDayOfWeek(DayOfWeek dayOfWeek) {
        GodSong.DayOfWeekEnum enumValue = GodSong.DayOfWeekEnum.valueOf(dayOfWeek.name());
        return mapper.toGodSongResponseList(godSongRepository.findByDayOfWeek(enumValue));
    }

    @Cacheable(value = "allGodSongs")
    public List<GodSongResponse> getAllSongs() {
        return mapper.toGodSongResponseList(godSongRepository.findAll());
    }

    @Cacheable(value = "todaysSongs")
    public List<GodSongResponse> getTodaysSongs() {
        DayOfWeek today = java.time.LocalDate.now().getDayOfWeek();
        GodSong.DayOfWeekEnum enumValue = GodSong.DayOfWeekEnum.valueOf(today.name());
        return mapper.toGodSongResponseList(godSongRepository.findByDayOfWeek(enumValue));
    }

    public GodSongResponse saveSong(GodSong song) {
        return mapper.toGodSongResponse(godSongRepository.save(song));
    }

    @Caching(evict = {
        @CacheEvict(value = "godSongs", key = "#id"),
        @CacheEvict(value = "allGodSongs", allEntries = true),
        @CacheEvict(value = "godSongsByGod", allEntries = true),
        @CacheEvict(value = "godSongsByDay", allEntries = true),
        @CacheEvict(value = "todaysSongs", allEntries = true)
    })
    public GodSongResponse updateSong(Long id, GodSong updatedSong) {
        return godSongRepository.findById(id)
                .map(song -> {
                    song.setGodName(updatedSong.getGodName());
                    song.setSongName(updatedSong.getSongName());
                    song.setSongUrl(updatedSong.getSongUrl());
                    song.setDescription(updatedSong.getDescription());
                    song.setDayOfWeek(updatedSong.getDayOfWeek());
                    return mapper.toGodSongResponse(godSongRepository.save(song));
                })
                .orElseThrow(() ->
                        new EntityNotFoundException("Song not found with id: " + id)
                );
    }

    @Caching(evict = {
        @CacheEvict(value = "godSongs", key = "#id"),
        @CacheEvict(value = "allGodSongs", allEntries = true),
        @CacheEvict(value = "godSongsByGod", allEntries = true),
        @CacheEvict(value = "godSongsByDay", allEntries = true),
        @CacheEvict(value = "todaysSongs", allEntries = true)
    })
    public void deleteSong(Long id) {
        if (!godSongRepository.existsById(id)) {
            throw new EntityNotFoundException("Song not found with id: " + id);
        }
        godSongRepository.deleteById(id);
    }
}