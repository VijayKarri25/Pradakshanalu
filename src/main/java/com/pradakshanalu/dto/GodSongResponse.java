package com.pradakshanalu.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GodSongResponse {

    private Long id;
    private String godName;
    private String songName;
    private String songUrl;
    private String description;
    private String dayOfWeek;
}
