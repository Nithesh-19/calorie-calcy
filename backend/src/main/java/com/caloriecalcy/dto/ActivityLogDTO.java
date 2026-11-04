package com.caloriecalcy.dto;

import com.caloriecalcy.entity.enums.ActivityType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ActivityLogDTO {
    private Long id;

    @NotBlank(message = "Activity name is required")
    private String activityName;

    @NotNull(message = "Activity type is required")
    private ActivityType activityType;

    @NotNull(message = "Duration in minutes is required")
    @Positive(message = "Duration must be positive")
    private Integer durationMinutes;

    private Double distanceKm;
    private String intensity; // LOW, MODERATE, HIGH
    private Double caloriesBurned;

    @NotNull(message = "Date is required")
    private LocalDate date;

    private LocalTime time;
    private String notes;
}
