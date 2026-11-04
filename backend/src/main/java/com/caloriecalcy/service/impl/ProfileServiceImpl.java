package com.caloriecalcy.service.impl;

import com.caloriecalcy.dto.UserProfileDTO;
import com.caloriecalcy.entity.User;
import com.caloriecalcy.entity.UserProfile;
import com.caloriecalcy.entity.WeightHistory;
import com.caloriecalcy.exception.ResourceNotFoundException;
import com.caloriecalcy.exception.UnauthorizedException;
import com.caloriecalcy.repository.UserProfileRepository;
import com.caloriecalcy.repository.UserRepository;
import com.caloriecalcy.repository.WeightHistoryRepository;
import com.caloriecalcy.service.FitnessCalculatorService;
import com.caloriecalcy.service.ProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class ProfileServiceImpl implements ProfileService {

    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final WeightHistoryRepository weightHistoryRepository;
    private final FitnessCalculatorService calculatorService;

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
    public UserProfileDTO getProfile() {
        User user = getAuthenticatedUser();
        UserProfile profile = userProfileRepository.findByUser(user)
                .orElseGet(() -> userProfileRepository.save(UserProfile.builder().user(user).build()));

        return mapToDTO(profile, user);
    }

    @Override
    @Transactional
    public UserProfileDTO updateProfile(UserProfileDTO dto) {
        User user = getAuthenticatedUser();
        UserProfile profile = userProfileRepository.findByUser(user)
                .orElseGet(() -> UserProfile.builder().user(user).build());

        populateProfile(profile, dto);
        UserProfile saved = userProfileRepository.save(profile);

        // Update name if passed
        if (dto.getFullName() != null && !dto.getFullName().trim().isEmpty()) {
            user.setFullName(dto.getFullName().trim());
            userRepository.save(user);
        }

        return mapToDTO(saved, user);
    }

    @Override
    @Transactional
    public UserProfileDTO completeOnboarding(UserProfileDTO dto) {
        User user = getAuthenticatedUser();
        UserProfile profile = userProfileRepository.findByUser(user)
                .orElseGet(() -> UserProfile.builder().user(user).build());

        populateProfile(profile, dto);
        profile.setOnboardingCompleted(true);
        UserProfile saved = userProfileRepository.save(profile);

        // Record initial weight entry
        if (saved.getCurrentWeightKg() != null && saved.getCurrentWeightKg() > 0) {
            WeightHistory initialWeight = WeightHistory.builder()
                    .user(user)
                    .weightKg(saved.getCurrentWeightKg())
                    .bodyFatPercentage(saved.getBodyFatPercentage())
                    .recordedDate(LocalDate.now())
                    .notes("Initial weight recorded during onboarding")
                    .build();
            weightHistoryRepository.save(initialWeight);
        }

        return mapToDTO(saved, user);
    }

    private void populateProfile(UserProfile profile, UserProfileDTO dto) {
        profile.setDateOfBirth(dto.getDateOfBirth());
        profile.setGender(dto.getGender());
        profile.setHeightCm(dto.getHeightCm());
        profile.setCurrentWeightKg(dto.getCurrentWeightKg());
        profile.setTargetWeightKg(dto.getTargetWeightKg());
        profile.setBodyFatPercentage(dto.getBodyFatPercentage());
        profile.setPrimaryGoal(dto.getPrimaryGoal());
        profile.setExperienceLevel(dto.getExperienceLevel());
        profile.setActivityLevel(dto.getActivityLevel());
        profile.setWorkoutLocation(dto.getWorkoutLocation());
        profile.setWorkoutDaysPerWeek(dto.getWorkoutDaysPerWeek());
        profile.setDietaryPreference(dto.getDietaryPreference());
        profile.setFoodAllergies(dto.getFoodAllergies());
        profile.setFoodRestrictions(dto.getFoodRestrictions());
        profile.setFoodPreferences(dto.getFoodPreferences());
        profile.setDailyFoodBudget(dto.getDailyFoodBudget());

        // Auto-calculate targets if not explicitly overridden
        if (dto.getCurrentWeightKg() != null && dto.getHeightCm() != null && dto.getGender() != null) {
            int age = calculatorService.calculateAge(dto.getDateOfBirth());
            double bmr = calculatorService.calculateBMR(dto.getCurrentWeightKg(), dto.getHeightCm(), age, dto.getGender());
            double tdee = calculatorService.calculateTDEE(bmr, dto.getActivityLevel());
            int calorieTarget = calculatorService.calculateDailyCalorieTarget(tdee, dto.getPrimaryGoal());

            FitnessCalculatorService.MacroTargets macros = calculatorService.calculateMacros(
                    calorieTarget, dto.getCurrentWeightKg(), dto.getPrimaryGoal()
            );

            profile.setDailyCalorieTarget(dto.getDailyCalorieTarget() != null ? dto.getDailyCalorieTarget() : calorieTarget);
            profile.setDailyProteinTarget(dto.getDailyProteinTarget() != null ? dto.getDailyProteinTarget() : macros.proteinGrams());
            profile.setDailyCarbTarget(dto.getDailyCarbTarget() != null ? dto.getDailyCarbTarget() : macros.carbGrams());
            profile.setDailyFatTarget(dto.getDailyFatTarget() != null ? dto.getDailyFatTarget() : macros.fatGrams());

            // Water recommendation: ~35ml per kg of bodyweight
            double recommendedWater = Math.round((dto.getCurrentWeightKg() * 0.035) * 10.0) / 10.0;
            profile.setDailyWaterTarget(dto.getDailyWaterTarget() != null ? dto.getDailyWaterTarget() : recommendedWater);

            // Step recommendation: standard 10,000 steps
            profile.setDailyStepTarget(dto.getDailyStepTarget() != null ? dto.getDailyStepTarget() : 10000);
        }
    }

    private UserProfileDTO mapToDTO(UserProfile profile, User user) {
        Double bmi = null;
        String bmiCategory = null;
        Double bmr = null;
        Double tdee = null;

        if (profile.getCurrentWeightKg() != null && profile.getHeightCm() != null) {
            bmi = calculatorService.calculateBMI(profile.getCurrentWeightKg(), profile.getHeightCm());
            bmiCategory = calculatorService.getBMICategory(bmi);

            if (profile.getGender() != null) {
                int age = calculatorService.calculateAge(profile.getDateOfBirth());
                bmr = calculatorService.calculateBMR(profile.getCurrentWeightKg(), profile.getHeightCm(), age, profile.getGender());
                tdee = calculatorService.calculateTDEE(bmr, profile.getActivityLevel());
            }
        }

        return UserProfileDTO.builder()
                .id(profile.getId())
                .userId(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .dateOfBirth(profile.getDateOfBirth())
                .gender(profile.getGender())
                .heightCm(profile.getHeightCm())
                .currentWeightKg(profile.getCurrentWeightKg())
                .targetWeightKg(profile.getTargetWeightKg())
                .bodyFatPercentage(profile.getBodyFatPercentage())
                .primaryGoal(profile.getPrimaryGoal())
                .experienceLevel(profile.getExperienceLevel())
                .activityLevel(profile.getActivityLevel())
                .workoutLocation(profile.getWorkoutLocation())
                .workoutDaysPerWeek(profile.getWorkoutDaysPerWeek())
                .dietaryPreference(profile.getDietaryPreference())
                .foodAllergies(profile.getFoodAllergies())
                .foodRestrictions(profile.getFoodRestrictions())
                .foodPreferences(profile.getFoodPreferences())
                .dailyFoodBudget(profile.getDailyFoodBudget())
                .dailyCalorieTarget(profile.getDailyCalorieTarget())
                .dailyProteinTarget(profile.getDailyProteinTarget())
                .dailyCarbTarget(profile.getDailyCarbTarget())
                .dailyFatTarget(profile.getDailyFatTarget())
                .dailyWaterTarget(profile.getDailyWaterTarget())
                .dailyStepTarget(profile.getDailyStepTarget())
                .onboardingCompleted(profile.isOnboardingCompleted())
                .bmi(bmi)
                .bmiCategory(bmiCategory)
                .bmr(bmr)
                .tdee(tdee)
                .build();
    }
}
