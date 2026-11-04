package com.caloriecalcy.dto;

import com.caloriecalcy.entity.enums.MealCategory;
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
public class FoodEntryDTO {
    private Long id;

    @NotBlank(message = "Food name is required")
    private String foodName;

    @NotNull(message = "Quantity is required")
    @Positive(message = "Quantity must be positive")
    private Double quantity;

    @NotBlank(message = "Unit is required")
    private String unit;

    @NotNull(message = "Calories are required")
    private Double calories;

    private Double protein;
    private Double carbs;
    private Double fat;
    private Double fiber;

    @NotNull(message = "Meal category is required")
    private MealCategory mealCategory;

    @NotNull(message = "Date is required")
    private LocalDate date;

    private LocalTime time;
    private boolean manualEntry;
    private boolean favorite;
}
