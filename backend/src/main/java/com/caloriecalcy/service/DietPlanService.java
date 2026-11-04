package com.caloriecalcy.service;

import com.caloriecalcy.dto.DietPlanDTO;
import com.caloriecalcy.dto.FoodEntryDTO;
import com.caloriecalcy.entity.enums.DietPlanType;

import java.util.List;

public interface DietPlanService {
    DietPlanDTO generateDietPlan(DietPlanType type, Integer durationDays);
    DietPlanDTO getActiveDietPlan();
    List<DietPlanDTO> getAllDietPlans();
    DietPlanDTO getDietPlanById(Long id);
    void deleteDietPlan(Long id);
    FoodEntryDTO addDietMealToFoodTracker(Long mealId);
}
