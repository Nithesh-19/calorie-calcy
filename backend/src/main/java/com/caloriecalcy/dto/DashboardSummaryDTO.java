package com.caloriecalcy.dto;

import com.caloriecalcy.entity.enums.FitnessGoal;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardSummaryDTO {
    private String userName;
    private FitnessGoal primaryGoal;
    private Double currentWeight;
    private Double targetWeight;
    private LocalDate date;

    // Daily Calorie & Macro Target vs Actual
    private Integer dailyCalorieTarget;
    private Double caloriesConsumed;
    private Double caloriesBurned;
    private Double remainingCalories;
    private boolean calorieExceeded;
    private Double excessCalories;

    private Integer dailyProteinTarget;
    private Double proteinConsumed;

    private Integer dailyCarbTarget;
    private Double carbsConsumed;

    private Integer dailyFatTarget;
    private Double fatConsumed;

    // Water & Steps & Sleep
    private Double dailyWaterTargetMl;
    private Integer waterConsumedMl;
    private Integer dailyStepTarget;
    private Integer stepsWalked;
    private Integer sleepDurationMinutes;

    // Workout progress
    private Integer totalWorkoutsScheduledToday;
    private Integer totalWorkoutsCompletedToday;

    // Lists
    private List<FoodEntryDTO> todaysMeals;
    private List<ActivityLogDTO> todaysActivities;
    private List<WorkoutDTO> todaysWorkouts;
    private List<DailyMetricPoint> weeklyCalories;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DailyMetricPoint {
        private String day;
        private Double consumed;
        private Double target;
        private Double burned;
    }
}
