package com.caloriecalcy.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProgressPhotoDTO {
    private Long id;
    private LocalDate photoDate;
    private String tag;
    private Double weightKg;
    private String fileName;
    private String fileUrl;
    private String notes;
    private LocalDateTime createdAt;
}
