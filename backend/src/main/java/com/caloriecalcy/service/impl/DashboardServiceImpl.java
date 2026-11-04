package com.caloriecalcy.service.impl;

import com.caloriecalcy.dto.DashboardSummaryDTO;
import com.caloriecalcy.dto.FoodEntryDTO;
import com.caloriecalcy.dto.ActivityLogDTO;
import com.caloriecalcy.dto.WorkoutDTO;
import com.caloriecalcy.entity.*;
import com.caloriecalcy.exception.ResourceNotFoundException;
import com.caloriecalcy.exception.UnauthorizedException;
import com.caloriecalcy.repository.*;
import com.caloriecalcy.service.ActivityService;
import com.caloriecalcy.service.DashboardService;
import com.caloriecalcy.service.FoodService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final FoodEntryRepository foodEntryRepository;
    private final ActivityLogRepository activityLogRepository;
    private final WaterLogRepository waterLogRepository;
    private final StepLogRepository stepLogRepository;
    private final SleepLogRepository sleepLogRepository;
    private final WorkoutRepository workoutRepository;
    private final FoodService foodService;
    private final ActivityService activityService;

    private User getAuthenticatedUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            throw new UnauthorizedException("User not authenticated");
        }
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Override
    @Transactional(readOnly = true)
    public DashboardSummaryDTO getDashboardSummary(LocalDate date) {
        User user = getAuthenticatedUser();
        LocalDate targetDate = (date != null) ? date : LocalDate.now();

        UserProfile profile = userProfileRepository.findByUser(user)
                .orElseGet(() -> UserProfile.builder()
                        .user(user)
                        .dailyCalorieTarget(2000)
                        .dailyProteinTarget(130)
                        .dailyCarbTarget(220)
                        .dailyFatTarget(65)
                        .dailyWaterTarget(2.5)
                        .dailyStepTarget(10000)
                        .build());

        int calorieTarget = profile.getDailyCalorieTarget() != null ? profile.getDailyCalorieTarget() : 2000;
        int proteinTarget = profile.getDailyProteinTarget() != null ? profile.getDailyProteinTarget() : 130;
        int carbTarget = profile.getDailyCarbTarget() != null ? profile.getDailyCarbTarget() : 220;
        int fatTarget = profile.getDailyFatTarget() != null ? profile.getDailyFatTarget() : 65;
        double waterTargetMl = (profile.getDailyWaterTarget() != null ? profile.getDailyWaterTarget() : 2.5) * 1000.0;
        int stepTarget = profile.getDailyStepTarget() != null ? profile.getDailyStepTarget() : 10000;

        // Sum consumed calories and macros for today
        Double calConsumed = foodEntryRepository.getTotalCaloriesForDate(user.getId(), targetDate);
        double caloriesConsumed = (calConsumed != null) ? Math.round(calConsumed * 10.0) / 10.0 : 0.0;

        Double pConsumed = foodEntryRepository.getTotalProteinForDate(user.getId(), targetDate);
        double proteinConsumed = (pConsumed != null) ? Math.round(pConsumed * 10.0) / 10.0 : 0.0;

        Double cConsumed = foodEntryRepository.getTotalCarbsForDate(user.getId(), targetDate);
        double carbsConsumed = (cConsumed != null) ? Math.round(cConsumed * 10.0) / 10.0 : 0.0;

        Double fConsumed = foodEntryRepository.getTotalFatForDate(user.getId(), targetDate);
        double fatConsumed = (fConsumed != null) ? Math.round(fConsumed * 10.0) / 10.0 : 0.0;

        // Sum burned calories from activities
        Double calBurned = activityLogRepository.getTotalCaloriesBurnedForDate(user.getId(), targetDate);
        double caloriesBurned = (calBurned != null) ? Math.round(calBurned * 10.0) / 10.0 : 0.0;

        // Remaining calories calculation
        double remainingCalories = calorieTarget - caloriesConsumed + caloriesBurned;
        boolean calorieExceeded = caloriesConsumed > calorieTarget;
        double excessCalories = calorieExceeded ? Math.round((caloriesConsumed - calorieTarget) * 10.0) / 10.0 : 0.0;

        // Water consumed
        Integer waterMl = waterLogRepository.getTotalWaterForDate(user.getId(), targetDate);
        int waterConsumedMl = (waterMl != null) ? waterMl : 0;

        // Steps today
        Integer stepsWalked = stepLogRepository.findByUserAndLogDate(user, targetDate)
                .map(StepLog::getStepCount).orElse(0);

        // Sleep today
        Integer sleepMinutes = sleepLogRepository.findByUserAndLogDate(user, targetDate)
                .map(SleepLog::getDurationMinutes).orElse(0);

        // Workouts
        List<Workout> todayWorkouts = workoutRepository.findByUserAndScheduledDate(user, targetDate);
        int scheduledWorkouts = todayWorkouts.size();
        int completedWorkouts = (int) todayWorkouts.stream().filter(Workout::isCompleted).count();

        // Meals & Activities lists
        List<FoodEntryDTO> meals = foodService.getEntriesForDate(targetDate);
        List<ActivityLogDTO> activities = activityService.getActivitiesForDate(targetDate);

        // Workouts DTOs
        List<WorkoutDTO> workoutDTOs = todayWorkouts.stream()
                .map(w -> WorkoutDTO.builder()
                        .id(w.getId())
                        .name(w.getName())
                        .type(w.getType())
                        .scheduledDate(w.getScheduledDate())
                        .durationMinutes(w.getDuration())
                        .completed(w.isCompleted())
                        .completedAt(w.getCompletedAt())
                        .notes(w.getNotes())
                        .build())
                .toList();

        // 7-day trend
        List<DashboardSummaryDTO.DailyMetricPoint> weeklyTrend = new ArrayList<>();
        LocalDate weekStart = targetDate.minusDays(6);
        for (int i = 0; i < 7; i++) {
            LocalDate day = weekStart.plusDays(i);
            Double dayCal = foodEntryRepository.getTotalCaloriesForDate(user.getId(), day);
            Double dayBurn = activityLogRepository.getTotalCaloriesBurnedForDate(user.getId(), day);
            String dayName = day.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);

            weeklyTrend.add(DashboardSummaryDTO.DailyMetricPoint.builder()
                    .day(dayName)
                    .consumed(dayCal != null ? Math.round(dayCal) : 0.0)
                    .target((double) calorieTarget)
                    .burned(dayBurn != null ? Math.round(dayBurn) : 0.0)
                    .build());
        }

        return DashboardSummaryDTO.builder()
                .userName(user.getFullName())
                .primaryGoal(profile.getPrimaryGoal())
                .currentWeight(profile.getCurrentWeightKg())
                .targetWeight(profile.getTargetWeightKg())
                .date(targetDate)
                .dailyCalorieTarget(calorieTarget)
                .caloriesConsumed(caloriesConsumed)
                .caloriesBurned(caloriesBurned)
                .remainingCalories(Math.round(remainingCalories * 10.0) / 10.0)
                .calorieExceeded(calorieExceeded)
                .excessCalories(excessCalories)
                .dailyProteinTarget(proteinTarget)
                .proteinConsumed(proteinConsumed)
                .dailyCarbTarget(carbTarget)
                .carbsConsumed(carbsConsumed)
                .dailyFatTarget(fatTarget)
                .fatConsumed(fatConsumed)
                .dailyWaterTargetMl(waterTargetMl)
                .waterConsumedMl(waterConsumedMl)
                .dailyStepTarget(stepTarget)
                .stepsWalked(stepsWalked)
                .sleepDurationMinutes(sleepMinutes)
                .totalWorkoutsScheduledToday(scheduledWorkouts)
                .totalWorkoutsCompletedToday(completedWorkouts)
                .todaysMeals(meals)
                .todaysActivities(activities)
                .todaysWorkouts(workoutDTOs)
                .weeklyCalories(weeklyTrend)
                .build();
    }
}
