package com.pradakshanalu.model;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.Index;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "pradakshanalu_sessions", indexes = {
	    @Index(name = "idx_active", columnList = "active"),
	    @Index(name = "idx_start_time", columnList = "startTime"),
	    @Index(name = "idx_active_start", columnList = "active,startTime"),
	    @Index(name = "idx_user_active", columnList = "user_id,active") // If you add user
	})
public class PradakshanaluSession {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    @Builder.Default      
    private boolean active = true;

    @Column(nullable = false)
    @Builder.Default      
    private Integer currentRound = 0;

    @Column(nullable = false)
    private Double distancePerRound;

    private LocalDateTime endTime;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer numberOfRounds;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "god_song_id")
    private GodSong selectedGodSong;

    @Column(nullable = false)
    @Builder.Default      
    private LocalDateTime startTime = LocalDateTime.now();

    @Column(nullable = false)
    private Double totalDistance;


    public PradakshanaluSession(Integer numberOfRounds,
                                Double distancePerRound,
                                GodSong song) {
        this.numberOfRounds = numberOfRounds;
        this.distancePerRound = distancePerRound;
        this.selectedGodSong = song;
    }

    @PrePersist
    @PreUpdate
    private void calculateTotalDistance() {
        if (numberOfRounds != null && distancePerRound != null) {
            this.totalDistance = numberOfRounds * distancePerRound;
        }
    }

    public Double getDistanceFromFirstRound() {
        return currentRound * distancePerRound;
    }
	
}
