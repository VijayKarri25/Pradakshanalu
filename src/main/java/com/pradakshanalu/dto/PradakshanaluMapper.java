package com.pradakshanalu.dto;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

import com.pradakshanalu.model.GodSong;
import com.pradakshanalu.model.PradakshanaluSession;
import com.pradakshanalu.model.SessionLocation;

@Mapper(componentModel = "spring")
public interface PradakshanaluMapper {

    @Mapping(target = "distanceFromFirstRound", expression = "java(session.getDistanceFromFirstRound())")
    PradakshanaluResponse toResponse(PradakshanaluSession session);
    
    @Mapping(target = "dayOfWeek", source = "dayOfWeek", qualifiedByName = "mapDayOfWeek")
    GodSongResponse toGodSongResponse(GodSong song);
    
    List<GodSongResponse> toGodSongResponseList(List<GodSong> songs);
    
    List<PradakshanaluResponse> toResponseList(List<PradakshanaluSession> sessions);
    
    SessionLocationResponse toLocationResponse(SessionLocation location);
    
    List<SessionLocationResponse> toLocationResponseList(List<SessionLocation> locations);
    
    @Named("mapDayOfWeek")
    default String mapDayOfWeek(GodSong.DayOfWeekEnum dayOfWeek) {
        return dayOfWeek != null ? dayOfWeek.name() : null;
    }
}