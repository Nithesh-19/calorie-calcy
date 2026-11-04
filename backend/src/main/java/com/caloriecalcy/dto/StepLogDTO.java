package com.caloriecalcy.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StepLogDTO {
    private Long id;

    @NotNull(message = "Step count is required")
    @PositiveOrZero(message = "Step count cannot be negative")
    private Integer stepCount;

    private Double distanceKm;
    private Double caloriesBurned;

    @NotNull(message = "Date is required")
    private LocalDate logDate;
}
