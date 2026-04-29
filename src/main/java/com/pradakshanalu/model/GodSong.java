package com.pradakshanalu.model;

import java.time.LocalDateTime;

import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.Where;

import com.pradakshanalu.config.Auditable;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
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
@SQLDelete(sql = "UPDATE god_songs SET deleted = true WHERE id = ?")
@Where(clause = "deleted = false")
@Table(name = "god_songs", indexes = {
	    @Index(name = "idx_god_name", columnList = "godName"),
	    @Index(name = "idx_day", columnList = "dayOfWeek"),
	    @Index(name = "idx_god_day", columnList = "godName,dayOfWeek")
	})
    public class GodSong extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String godName;

    @Column(nullable = false, length = 150)
    private String songName;

    @Column(nullable = false, length = 255)
    private String songUrl;

    @Column(length = 500)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DayOfWeekEnum dayOfWeek;
    
    @Builder.Default
    @Column(name = "deleted")
    private boolean deleted = false;
    
    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    public enum DayOfWeekEnum {
        MONDAY, TUESDAY, WEDNESDAY, THURSDAY,
        FRIDAY, SATURDAY, SUNDAY
    }
}
