package com.caloriecalcy.controller;

import com.caloriecalcy.dto.ApiResponse;
import com.caloriecalcy.dto.DashboardSummaryDTO;
import com.caloriecalcy.entity.enums.ActivityLevel;
import com.caloriecalcy.entity.enums.FitnessGoal;
import com.caloriecalcy.entity.enums.Gender;
import com.caloriecalcy.service.DashboardService;
import com.caloriecalcy.service.FitnessCalculatorService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/fitness")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;
    private final FitnessCalculatorService calculatorService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<DashboardSummaryDTO>> getDashboard(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate targetDate = (date != null) ? date : LocalDate.now();
        DashboardSummaryDTO summary = dashboardService.getDashboardSummary(targetDate);
        return ResponseEntity.ok(ApiResponse.ok(summary));
    }

    @GetMapping("/calculations")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCalculations(
            @RequestParam double weightKg,
            @RequestParam double heightCm,
            @RequestParam int age,
            @RequestParam Gender gender,
            @RequestParam(defaultValue = "SEDENTARY") ActivityLevel activityLevel,
            @RequestParam(defaultValue = "GENERAL_FITNESS") FitnessGoal goal) {

        double bmi = calculatorService.calculateBMI(weightKg, heightCm);
        String bmiCategory = calculatorService.getBMICategory(bmi);
        double bmr = calculatorService.calculateBMR(weightKg, heightCm, age, gender);
        double tdee = calculatorService.calculateTDEE(bmr, activityLevel);
        int calorieTarget = calculatorService.calculateDailyCalorieTarget(tdee, goal);
        FitnessCalculatorService.MacroTargets macros = calculatorService.calculateMacros(calorieTarget, weightKg, goal);

        Map<String, Object> result = new HashMap<>();
        result.put("bmi", bmi);
        result.put("bmiCategory", bmiCategory);
        result.put("bmr", bmr);
        result.put("tdee", tdee);
        result.put("dailyCalorieTarget", calorieTarget);
        result.put("proteinGrams", macros.proteinGrams());
        result.put("carbGrams", macros.carbGrams());
        result.put("fatGrams", macros.fatGrams());

        return ResponseEntity.ok(ApiResponse.ok(result));
    }
}
