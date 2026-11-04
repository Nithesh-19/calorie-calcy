package com.caloriecalcy.service.impl;

import com.caloriecalcy.entity.*;
import com.caloriecalcy.exception.ResourceNotFoundException;
import com.caloriecalcy.exception.UnauthorizedException;
import com.caloriecalcy.repository.*;
import com.caloriecalcy.service.AchievementService;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class AchievementServiceImpl implements AchievementService {

    private final AchievementRepository achievementRepository;
    private final UserAchievementRepository userAchievementRepository;
    private final UserRepository userRepository;
    private final WorkoutRepository workoutRepository;
    private final FoodEntryRepository foodEntryRepository;
    private final StepLogRepository stepLogRepository;

    @PostConstruct
    public void seedAchievements() {
        if (achievementRepository.count() == 0) {
            List<Achievement> list = List.of(
                    Achievement.builder().code("FIRST_WORKOUT").name("Iron Starter").description("Completed and logged your first workout session.").iconName("Dumbbell").category("WORKOUT").build(),
                    Achievement.builder().code("5_WORKOUTS").name("Momentum Builder").description("Successfully completed 5 workout routines.").iconName("Flame").category("WORKOUT").build(),
                    Achievement.builder().code("FIRST_MEAL").name("Nutrition Conscious").description("Logged your very first meal to track calories.").iconName("Utensils").category("NUTRITION").build(),
                    Achievement.builder().code("HYDRATION_HERO").name("Hydration Hero").description("Reached your daily water intake goal.").iconName("Droplets").category("HYDRATION").build(),
                    Achievement.builder().code("10K_STEPS").name("Stride Master").description("Logged 10,000 or more steps in a single day.").iconName("Footprints").category("STEPS").build(),
                    Achievement.builder().code("CONSISTENCY_CHAMP").name("Consistency Champ").description("Maintained activity tracking across 7 consecutive days.").iconName("Trophy").category("STREAK").build()
            );
            achievementRepository.saveAll(list);
        }
    }

    private User getAuthenticatedUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            throw new UnauthorizedException("User not authenticated");
        }
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Override
    @Transactional
    public List<Map<String, Object>> getUserAchievements() {
        User user = getAuthenticatedUser();
        checkAndUnlockAchievements(); // evaluate live unlocks

        List<Achievement> allAchievements = achievementRepository.findAll();
        List<UserAchievement> userUnlocked = userAchievementRepository.findByUserOrderByUnlockedAtDesc(user);
        Set<String> unlockedCodes = new HashSet<>();
        Map<String, java.time.LocalDateTime> unlockedTimes = new HashMap<>();

        for (UserAchievement ua : userUnlocked) {
            unlockedCodes.add(ua.getAchievement().getCode());
            unlockedTimes.put(ua.getAchievement().getCode(), ua.getUnlockedAt());
        }

        List<Map<String, Object>> result = new ArrayList<>();
        for (Achievement a : allAchievements) {
            Map<String, Object> item = new HashMap<>();
            item.put("id", a.getId());
            item.put("code", a.getCode());
            item.put("name", a.getName());
            item.put("description", a.getDescription());
            item.put("iconName", a.getIconName());
            item.put("category", a.getCategory());
            boolean unlocked = unlockedCodes.contains(a.getCode());
            item.put("unlocked", unlocked);
            item.put("unlockedAt", unlockedTimes.get(a.getCode()));
            result.add(item);
        }

        return result;
    }

    @Override
    @Transactional
    public void checkAndUnlockAchievements() {
        User user = getAuthenticatedUser();

        // 1. Check First Workout
        int workoutCount = workoutRepository.findByUserOrderByScheduledDateDesc(user).size();
        if (workoutCount >= 1) {
            unlock(user, "FIRST_WORKOUT");
        }
        if (workoutCount >= 5) {
            unlock(user, "5_WORKOUTS");
        }

        // 2. Check First Meal
        int mealCount = foodEntryRepository.findByUserAndDateOrderByTimeAsc(user, java.time.LocalDate.now()).size();
        if (mealCount >= 1) {
            unlock(user, "FIRST_MEAL");
        }

        // 3. Check 10k steps
        stepLogRepository.findByUserOrderByLogDateDesc(user).stream()
                .filter(s -> s.getStepCount() != null && s.getStepCount() >= 10000)
                .findFirst()
                .ifPresent(s -> unlock(user, "10K_STEPS"));
    }

    private void unlock(User user, String code) {
        achievementRepository.findByCode(code).ifPresent(achievement -> {
            if (!userAchievementRepository.existsByUserAndAchievement(user, achievement)) {
                UserAchievement ua = UserAchievement.builder()
                        .user(user)
                        .achievement(achievement)
                        .build();
                userAchievementRepository.save(ua);
            }
        });
    }
}
