package com.caloriecalcy.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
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
public class SleepLogDTO {
    private Long id;
    private LocalDateTime sleepTime;
    private LocalDateTime wakeTime;

    @NotNull(message = "Duration in minutes is required")
    @Positive(message = "Duration must be positive")
    private Integer durationMinutes;

    private Integer qualityScore;
    private String notes;

    @NotNull(message = "Date is required")
    private LocalDate logDate;
}
