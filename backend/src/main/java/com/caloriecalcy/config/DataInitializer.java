package com.caloriecalcy.config;

import com.caloriecalcy.entity.*;
import com.caloriecalcy.entity.enums.*;
import com.caloriecalcy.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Component
@Order(10)
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final NotificationPreferenceRepository notificationPreferenceRepository;
    private final WeightHistoryRepository weightHistoryRepository;
    private final BodyMeasurementRepository bodyMeasurementRepository;
    private final FoodEntryRepository foodEntryRepository;
    private final WaterLogRepository waterLogRepository;
    private final StepLogRepository stepLogRepository;
    private final SleepLogRepository sleepLogRepository;
    private final WorkoutRepository workoutRepository;
    private final ExerciseRepository exerciseRepository;
    private final DietPlanRepository dietPlanRepository;
    private final AchievementRepository achievementRepository;
    private final UserAchievementRepository userAchievementRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        seedDemoUser();
    }

    private void seedDemoUser() {
        final String demoEmail = "athlete@caloriecalcy.com";
        if (userRepository.existsByEmail(demoEmail)) {
            log.info("Demo user already exists: {}", demoEmail);
            return;
        }

        log.info("Seeding demo athlete user: {}", demoEmail);

        // 1. User
        User demoUser = User.builder()
                .fullName("Alex Rivera")
                .email(demoEmail)
                .password(passwordEncoder.encode("Password123!"))
                .emailVerified(true)
                .build();
        User savedUser = userRepository.save(demoUser);

        // 2. User Profile (Fully onboarded with scientific targets)
        UserProfile profile = UserProfile.builder()
                .user(savedUser)
                .dateOfBirth(LocalDate.of(1998, 5, 15))
                .gender(Gender.MALE)
                .heightCm(178.0)
                .currentWeightKg(76.5)
                .targetWeightKg(72.0)
                .bodyFatPercentage(14.5)
                .primaryGoal(FitnessGoal.FAT_LOSS)
                .experienceLevel(ExperienceLevel.INTERMEDIATE)
                .activityLevel(ActivityLevel.MODERATELY_ACTIVE)
                .workoutLocation(WorkoutLocation.GYM)
                .workoutDaysPerWeek(5)
                .dietaryPreference(DietaryPreference.NON_VEGETARIAN)
                .dailyCalorieTarget(2150)
                .dailyProteinTarget(165)
                .dailyCarbTarget(220)
                .dailyFatTarget(55)
                .dailyWaterTarget(3.0)
                .dailyStepTarget(10000)
                .onboardingCompleted(true)
                .build();
        userProfileRepository.save(profile);

        // 3. Notification Preferences
        NotificationPreference notifs = NotificationPreference.builder()
                .user(savedUser)
                .mealReminders(true)
                .workoutReminders(true)
                .waterReminders(true)
                .sleepReminders(true)
                .weeklySummaryEmails(true)
                .build();
        notificationPreferenceRepository.save(notifs);

        // 4. Weight History (Last 5 weeks for trajectory chart)
        LocalDate today = LocalDate.now();
        List<WeightHistory> weightHistory = List.of(
                WeightHistory.builder().user(savedUser).weightKg(78.5).bodyFatPercentage(15.8).recordedDate(today.minusDays(28)).notes("Starting cut phase").build(),
                WeightHistory.builder().user(savedUser).weightKg(77.9).bodyFatPercentage(15.4).recordedDate(today.minusDays(21)).notes("Consistent deficit maintained").build(),
                WeightHistory.builder().user(savedUser).weightKg(77.3).bodyFatPercentage(15.0).recordedDate(today.minusDays(14)).notes("Good energy in gym").build(),
                WeightHistory.builder().user(savedUser).weightKg(76.8).bodyFatPercentage(14.7).recordedDate(today.minusDays(7)).notes("Waist noticeably leaner").build(),
                WeightHistory.builder().user(savedUser).weightKg(76.5).bodyFatPercentage(14.5).recordedDate(today).notes("Current weigh-in").build()
        );
        weightHistoryRepository.saveAll(weightHistory);

        // 5. Body Measurements
        BodyMeasurement measurements = BodyMeasurement.builder()
                .user(savedUser)
                .chestCm(102.0)
                .waistCm(82.0)
                .hipsCm(96.0)
                .bicepsCm(37.5)
                .thighsCm(58.0)
                .calvesCm(37.0)
                .neckCm(38.0)
                .shouldersCm(118.0)
                .recordedDate(today)
                .notes("Monthly tape check")
                .build();
        bodyMeasurementRepository.save(measurements);

        // 6. Food Entries for Today
        List<FoodEntry> meals = List.of(
                FoodEntry.builder()
                        .user(savedUser)
                        .foodName("Oatmeal with Blueberries & Honey")
                        .quantity(1.0)
                        .unit("bowl (240g)")
                        .calories(350.0)
                        .protein(12.0)
                        .carbs(60.0)
                        .fat(6.0)
                        .fiber(6.0)
                        .mealCategory(MealCategory.BREAKFAST)
                        .date(today)
                        .time(LocalTime.of(8, 15))
                        .isFavorite(true)
                        .build(),
                FoodEntry.builder()
                        .user(savedUser)
                        .foodName("Boiled Eggs (2 whole)")
                        .quantity(2.0)
                        .unit("large eggs")
                        .calories(156.0)
                        .protein(13.0)
                        .carbs(1.2)
                        .fat(10.6)
                        .fiber(0.0)
                        .mealCategory(MealCategory.BREAKFAST)
                        .date(today)
                        .time(LocalTime.of(8, 30))
                        .isFavorite(true)
                        .build(),
                FoodEntry.builder()
                        .user(savedUser)
                        .foodName("Grilled Chicken Breast with Brown Rice")
                        .quantity(1.0)
                        .unit("plate (350g)")
                        .calories(520.0)
                        .protein(48.0)
                        .carbs(56.0)
                        .fat(8.0)
                        .fiber(5.0)
                        .mealCategory(MealCategory.LUNCH)
                        .date(today)
                        .time(LocalTime.of(13, 0))
                        .isFavorite(false)
                        .build(),
                FoodEntry.builder()
                        .user(savedUser)
                        .foodName("Greek Yogurt with Mixed Almonds")
                        .quantity(1.0)
                        .unit("cup (200g)")
                        .calories(220.0)
                        .protein(20.0)
                        .carbs(14.0)
                        .fat(9.0)
                        .fiber(2.0)
                        .mealCategory(MealCategory.EVENING_SNACK)
                        .date(today)
                        .time(LocalTime.of(17, 30))
                        .isFavorite(false)
                        .build(),
                FoodEntry.builder()
                        .user(savedUser)
                        .foodName("Baked Salmon with Steamed Asparagus")
                        .quantity(1.0)
                        .unit("serving (300g)")
                        .calories(480.0)
                        .protein(40.0)
                        .carbs(18.0)
                        .fat(22.0)
                        .fiber(4.0)
                        .mealCategory(MealCategory.DINNER)
                        .date(today)
                        .time(LocalTime.of(20, 30))
                        .isFavorite(true)
                        .build()
        );
        foodEntryRepository.saveAll(meals);

        // 7. Water Logs for Today (Total: 2250 ml)
        List<WaterLog> waterLogs = List.of(
                WaterLog.builder().user(savedUser).amountMl(500).logDate(today).logTime(LocalTime.of(8, 30)).build(),
                WaterLog.builder().user(savedUser).amountMl(500).logDate(today).logTime(LocalTime.of(11, 15)).build(),
                WaterLog.builder().user(savedUser).amountMl(750).logDate(today).logTime(LocalTime.of(14, 45)).build(),
                WaterLog.builder().user(savedUser).amountMl(500).logDate(today).logTime(LocalTime.of(17, 20)).build()
        );
        waterLogRepository.saveAll(waterLogs);

        // 8. Step Log for Today
        StepLog stepLog = StepLog.builder()
                .user(savedUser)
                .stepCount(8450)
                .distanceKm(6.3)
                .caloriesBurned(390.0)
                .logDate(today)
                .build();
        stepLogRepository.save(stepLog);

        // 9. Sleep Log for Today
        SleepLog sleepLog = SleepLog.builder()
                .user(savedUser)
                .sleepTime(LocalDateTime.of(today.minusDays(1), LocalTime.of(23, 15)))
                .wakeTime(LocalDateTime.of(today, LocalTime.of(6, 45)))
                .durationMinutes(450)
                .qualityScore(8)
                .notes("Deep restful sleep, woke up energized")
                .logDate(today)
                .build();
        sleepLogRepository.save(sleepLog);

        // 10. Completed Workout for Yesterday
        Workout yesterdayWorkout = Workout.builder()
                .user(savedUser)
                .name("Pull Day Strength")
                .type("Strength")
                .scheduledDate(today.minusDays(1))
                .duration(60)
                .isCompleted(true)
                .completedAt(LocalDateTime.of(today.minusDays(1), LocalTime.of(18, 30)))
                .notes("Felt strong on deadlifts and pull-ups")
                .build();
        workoutRepository.save(yesterdayWorkout);

        // 11. Scheduled Workout for Today
        List<WorkoutExercise> workoutExercises = new ArrayList<>();
        Workout todayWorkout = Workout.builder()
                .user(savedUser)
                .name("Push Day Hypertrophy")
                .type("Hypertrophy")
                .scheduledDate(today)
                .duration(55)
                .isCompleted(false)
                .notes("Focus on full range of motion and controlled negatives")
                .exercises(workoutExercises)
                .build();

        // Attach sample exercises to today's workout
        List<Exercise> allExercises = exerciseRepository.findAll();
        if (!allExercises.isEmpty()) {
            int order = 1;
            for (Exercise ex : allExercises) {
                if (ex.getMuscleGroup() == MuscleGroup.CHEST || ex.getMuscleGroup() == MuscleGroup.SHOULDERS || ex.getMuscleGroup() == MuscleGroup.ARMS) {
                    workoutExercises.add(WorkoutExercise.builder()
                            .workout(todayWorkout)
                            .exercise(ex)
                            .sets(ex.getMuscleGroup() == MuscleGroup.CHEST ? 4 : 3)
                            .reps(ex.getMuscleGroup() == MuscleGroup.ARMS ? 12 : 8)
                            .weight(ex.getMuscleGroup() == MuscleGroup.CHEST ? 80.0 : 25.0)
                            .restSeconds(90)
                            .orderIndex(order++)
                            .build());
                    if (workoutExercises.size() >= 4) break;
                }
            }
        }
        workoutRepository.save(todayWorkout);

        // 12. Active Diet Plan
        List<DietPlanMeal> planMeals = new ArrayList<>();
        DietPlan dietPlan = DietPlan.builder()
                .user(savedUser)
                .name("7-Day High Protein Lean Cut (Strict)")
                .type(DietPlanType.STRICT)
                .startDate(today)
                .endDate(today.plusDays(7))
                .dailyCalorieTarget(2150)
                .dailyProteinTarget(165)
                .dailyCarbTarget(220)
                .dailyFatTarget(55)
                .isActive(true)
                .meals(planMeals)
                .build();

        planMeals.add(DietPlanMeal.builder().dietPlan(dietPlan).dayNumber(1).mealCategory(MealCategory.BREAKFAST).foodName("Oatmeal with Blueberries & 2 Whole Eggs").quantity(1.0).unit("serving").calories(506.0).protein(25.0).carbs(61.0).fat(17.0).instructions("Cook oats in water, top with berries. Boil eggs separately.").build());
        planMeals.add(DietPlanMeal.builder().dietPlan(dietPlan).dayNumber(1).mealCategory(MealCategory.LUNCH).foodName("Grilled Chicken Breast with Brown Rice & Broccoli").quantity(1.0).unit("serving").calories(520.0).protein(48.0).carbs(56.0).fat(8.0).instructions("Grill breast with olive oil spray and herbs. Steam fresh broccoli.").build());
        planMeals.add(DietPlanMeal.builder().dietPlan(dietPlan).dayNumber(1).mealCategory(MealCategory.EVENING_SNACK).foodName("Greek Yogurt with Mixed Almonds").quantity(1.0).unit("cup").calories(220.0).protein(20.0).carbs(14.0).fat(9.0).instructions("Combine 0% greek yogurt with 15g crushed raw almonds.").build());
        planMeals.add(DietPlanMeal.builder().dietPlan(dietPlan).dayNumber(1).mealCategory(MealCategory.DINNER).foodName("Baked Salmon with Steamed Asparagus & Quinoa").quantity(1.0).unit("serving").calories(540.0).protein(42.0).carbs(40.0).fat(22.0).instructions("Bake salmon at 200C for 14 minutes with lemon and dill.").build());

        dietPlanRepository.save(dietPlan);

        // 13. Achievements for Demo User
        List<Achievement> achievements = achievementRepository.findAll();
        for (Achievement ach : achievements) {
            if ("FIRST_WORKOUT".equals(ach.getCode()) || "FIRST_MEAL".equals(ach.getCode()) || "HYDRATION_HERO".equals(ach.getCode())) {
                UserAchievement ua = UserAchievement.builder()
                        .user(savedUser)
                        .achievement(ach)
                        .build();
                userAchievementRepository.save(ua);
            }
        }

        log.info("Successfully seeded demo athlete user with full data!");
    }
}
