package com.caloriecalcy.service.impl;

import com.caloriecalcy.dto.ActivityLogDTO;
import com.caloriecalcy.entity.ActivityLog;
import com.caloriecalcy.entity.User;
import com.caloriecalcy.entity.UserProfile;
import com.caloriecalcy.entity.enums.ActivityType;
import com.caloriecalcy.exception.ResourceNotFoundException;
import com.caloriecalcy.exception.UnauthorizedException;
import com.caloriecalcy.repository.ActivityLogRepository;
import com.caloriecalcy.repository.UserProfileRepository;
import com.caloriecalcy.repository.UserRepository;
import com.caloriecalcy.service.ActivityService;
import com.caloriecalcy.service.FitnessCalculatorService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ActivityServiceImpl implements ActivityService {

    private final ActivityLogRepository activityLogRepository;
    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final FitnessCalculatorService calculatorService;

    // Standard MET values (Compendium of Physical Activities)
    private static final Map<ActivityType, Double> MET_VALUES = Map.ofEntries(
            Map.entry(ActivityType.WALKING, 3.5),
            Map.entry(ActivityType.JOGGING, 7.0),
            Map.entry(ActivityType.RUNNING, 9.8),
            Map.entry(ActivityType.CYCLING, 7.5),
            Map.entry(ActivityType.SWIMMING, 8.0),
            Map.entry(ActivityType.YOGA, 3.0),
            Map.entry(ActivityType.DANCING, 4.8),
            Map.entry(ActivityType.WEIGHT_TRAINING, 5.0),
            Map.entry(ActivityType.SPORTS, 7.0),
            Map.entry(ActivityType.HIIT, 8.5),
            Map.entry(ActivityType.JUMP_ROPE, 11.0),
            Map.entry(ActivityType.OTHER, 4.0)
    );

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
    public List<ActivityLogDTO> getActivitiesForDate(LocalDate date) {
        User user = getAuthenticatedUser();
        return activityLogRepository.findByUserAndDateOrderByTimeAsc(user, date).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    @Transactional
    public ActivityLogDTO logActivity(ActivityLogDTO dto) {
        User user = getAuthenticatedUser();
        UserProfile profile = userProfileRepository.findByUser(user).orElse(null);

        double weight = (profile != null && profile.getCurrentWeightKg() != null && profile.getCurrentWeightKg() > 0)
                ? profile.getCurrentWeightKg() : 70.0;

        double calories = dto.getCaloriesBurned() != null && dto.getCaloriesBurned() > 0
                ? dto.getCaloriesBurned()
                : calculateCalories(dto.getActivityType(), weight, dto.getDurationMinutes());

        ActivityLog activity = ActivityLog.builder()
                .user(user)
                .activityName(dto.getActivityName().trim())
                .activityType(dto.getActivityType())
                .duration(dto.getDurationMinutes())
                .distance(dto.getDistanceKm())
                .intensity(dto.getIntensity() != null ? dto.getIntensity() : "MODERATE")
                .caloriesBurned(calories)
                .date(dto.getDate() != null ? dto.getDate() : LocalDate.now())
                .time(dto.getTime() != null ? dto.getTime() : LocalTime.now())
                .notes(dto.getNotes())
                .build();

        ActivityLog saved = activityLogRepository.save(activity);
        return mapToDTO(saved);
    }

    @Override
    @Transactional
    public void deleteActivity(Long id) {
        User user = getAuthenticatedUser();
        ActivityLog log = activityLogRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Activity not found with id: " + id));

        if (!log.getUser().getId().equals(user.getId())) {
            throw new UnauthorizedException("Unauthorized");
        }

        activityLogRepository.delete(log);
    }

    @Override
    public List<Map<String, Object>> getSuggestedActivitiesForCalorieDeficit(double excessCalories) {
        User user = getAuthenticatedUser();
        UserProfile profile = userProfileRepository.findByUser(user).orElse(null);
        double weight = (profile != null && profile.getCurrentWeightKg() != null) ? profile.getCurrentWeightKg() : 70.0;

        // Provide 5 healthy, non-extreme activity suggestions
        List<ActivityType> suggestedTypes = List.of(
                ActivityType.WALKING,
                ActivityType.CYCLING,
                ActivityType.JOGGING,
                ActivityType.SWIMMING,
                ActivityType.YOGA
        );

        List<Map<String, Object>> suggestions = new ArrayList<>();
        double targetBurn = Math.min(excessCalories, 500); // capped to avoid recommending extreme compensatory workouts

        for (ActivityType type : suggestedTypes) {
            double met = MET_VALUES.getOrDefault(type, 4.0);
            // duration (hours) = targetBurn / (met * weight)
            int minutes = (int) Math.round((targetBurn / (met * weight)) * 60.0);
            minutes = Math.max(15, Math.min(minutes, 75)); // sensible range

            double estimatedBurn = calculatorService.calculateCaloriesBurned(met, weight, minutes);

            Map<String, Object> item = new HashMap<>();
            item.put("activityType", type.name());
            item.put("title", formatActivityName(type));
            item.put("suggestedDurationMinutes", minutes);
            item.put("estimatedCaloriesBurned", estimatedBurn);
            item.put("note", "Recommended at a comfortable, non-strenuous pace.");
            suggestions.add(item);
        }

        return suggestions;
    }

    private double calculateCalories(ActivityType type, double weightKg, int durationMinutes) {
        double met = MET_VALUES.getOrDefault(type, 4.0);
        return calculatorService.calculateCaloriesBurned(met, weightKg, durationMinutes);
    }

    private String formatActivityName(ActivityType type) {
        return switch (type) {
            case WALKING -> "Brisk Walking";
            case JOGGING -> "Light Jogging";
            case RUNNING -> "Outdoor Running";
            case CYCLING -> "Moderate Cycling";
            case SWIMMING -> "Freestyle Swimming";
            case YOGA -> "Vinyasa / Flow Yoga";
            case DANCING -> "Zumba / Aerobic Dance";
            case WEIGHT_TRAINING -> "Strength Circuit";
            case HIIT -> "HIIT Interval Session";
            case JUMP_ROPE -> "Jump Rope Intervals";
            case SPORTS -> "Badminton / Tennis";
            case OTHER -> "Active Recreation";
        };
    }

    private ActivityLogDTO mapToDTO(ActivityLog log) {
        return ActivityLogDTO.builder()
                .id(log.getId())
                .activityName(log.getActivityName())
                .activityType(log.getActivityType())
                .durationMinutes(log.getDuration())
                .distanceKm(log.getDistance())
                .intensity(log.getIntensity())
                .caloriesBurned(log.getCaloriesBurned())
                .date(log.getDate())
                .time(log.getTime())
                .notes(log.getNotes())
                .build();
    }
}
