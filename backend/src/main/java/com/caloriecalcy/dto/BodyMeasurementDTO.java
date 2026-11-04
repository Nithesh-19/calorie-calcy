package com.caloriecalcy.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BodyMeasurementDTO {
    private Long id;
    private Double chestCm;
    private Double waistCm;
    private Double hipsCm;
    private Double bicepsCm;
    private Double thighsCm;
    private Double calvesCm;
    private Double neckCm;
    private Double shouldersCm;

    @NotNull(message = "Date is required")
    private LocalDate recordedDate;

    private String notes;
}
