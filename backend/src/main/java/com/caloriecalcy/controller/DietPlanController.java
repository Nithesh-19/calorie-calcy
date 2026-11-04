package com.caloriecalcy.controller;

import com.caloriecalcy.dto.ApiResponse;
import com.caloriecalcy.dto.DietPlanDTO;
import com.caloriecalcy.dto.FoodEntryDTO;
import com.caloriecalcy.entity.enums.DietPlanType;
import com.caloriecalcy.service.DietPlanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/diet-plans")
@RequiredArgsConstructor
public class DietPlanController {

    private final DietPlanService dietPlanService;

    @PostMapping("/generate")
    public ResponseEntity<ApiResponse<DietPlanDTO>> generatePlan(
            @RequestParam(defaultValue = "STRICT") DietPlanType type,
            @RequestParam(defaultValue = "7") Integer days) {
        DietPlanDTO plan = dietPlanService.generateDietPlan(type, days);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Diet plan generated successfully", plan));
    }

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<DietPlanDTO>> getActivePlan() {
        DietPlanDTO plan = dietPlanService.getActiveDietPlan();
        return ResponseEntity.ok(ApiResponse.ok(plan));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<DietPlanDTO>>> getAllPlans() {
        return ResponseEntity.ok(ApiResponse.ok(dietPlanService.getAllDietPlans()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<DietPlanDTO>> getPlanById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(dietPlanService.getDietPlanById(id)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deletePlan(@PathVariable Long id) {
        dietPlanService.deleteDietPlan(id);
        return ResponseEntity.ok(ApiResponse.ok("Diet plan deleted", null));
    }

    @PostMapping("/meals/{mealId}/track")
    public ResponseEntity<ApiResponse<FoodEntryDTO>> trackDietMeal(@PathVariable Long mealId) {
        FoodEntryDTO tracked = dietPlanService.addDietMealToFoodTracker(mealId);
        return ResponseEntity.ok(ApiResponse.ok("Meal logged to food tracker", tracked));
    }
}
