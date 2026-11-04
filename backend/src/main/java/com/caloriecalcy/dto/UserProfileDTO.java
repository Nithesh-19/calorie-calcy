package com.caloriecalcy.dto;

import com.caloriecalcy.entity.enums.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileDTO {
    private Long id;
    private Long userId;
    private String fullName;
    private String email;
    private LocalDate dateOfBirth;
    private Gender gender;
    private Double heightCm;
    private Double currentWeightKg;
    private Double targetWeightKg;
    private Double bodyFatPercentage;
    private FitnessGoal primaryGoal;
    private ExperienceLevel experienceLevel;
    private ActivityLevel activityLevel;
    private WorkoutLocation workoutLocation;
    private Integer workoutDaysPerWeek;
    private DietaryPreference dietaryPreference;
    private String foodAllergies;
    private String foodRestrictions;
    private String foodPreferences;
    private Double dailyFoodBudget;
    private Integer dailyCalorieTarget;
    private Integer dailyProteinTarget;
    private Integer dailyCarbTarget;
    private Integer dailyFatTarget;
    private Double dailyWaterTarget;
    private Integer dailyStepTarget;
    private boolean onboardingCompleted;

    // Derived metrics
    private Double bmi;
    private String bmiCategory;
    private Double bmr;
    private Double tdee;
}
