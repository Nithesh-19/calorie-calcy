package com.caloriecalcy.dto;

import com.caloriecalcy.entity.enums.DietPlanType;
import com.caloriecalcy.entity.enums.MealCategory;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DietPlanDTO {
    private Long id;
    private String name;
    private DietPlanType type;
    private LocalDate startDate;
    private LocalDate endDate;
    private Integer dailyCalorieTarget;
    private Integer dailyProteinTarget;
    private Integer dailyCarbTarget;
    private Integer dailyFatTarget;
    private boolean active;
    
    @Builder.Default
    private List<DietPlanMealDTO> meals = new ArrayList<>();

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DietPlanMealDTO {
        private Long id;
        private Integer dayNumber;
        private MealCategory mealCategory;
        private String foodName;
        private Double quantity;
        private String unit;
        private Double calories;
        private Double protein;
        private Double carbs;
        private Double fat;
        private String instructions;
        private String alternatives;
    }
}
