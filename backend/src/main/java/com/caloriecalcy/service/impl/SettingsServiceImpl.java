package com.caloriecalcy.service.impl;

import com.caloriecalcy.entity.*;
import com.caloriecalcy.exception.BadRequestException;
import com.caloriecalcy.exception.ResourceNotFoundException;
import com.caloriecalcy.exception.UnauthorizedException;
import com.caloriecalcy.repository.*;
import com.caloriecalcy.service.SettingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SettingsServiceImpl implements SettingsService {

    private final UserRepository userRepository;
    private final NotificationPreferenceRepository notificationPreferenceRepository;
    private final UserProfileRepository userProfileRepository;
    private final FoodEntryRepository foodEntryRepository;
    private final WorkoutRepository workoutRepository;
    private final ActivityLogRepository activityLogRepository;
    private final WeightHistoryRepository weightHistoryRepository;
    private final WaterLogRepository waterLogRepository;
    private final PasswordEncoder passwordEncoder;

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
    public NotificationPreference getNotificationPreferences() {
        User user = getAuthenticatedUser();
        return notificationPreferenceRepository.findByUser(user)
                .orElseGet(() -> notificationPreferenceRepository.save(NotificationPreference.builder().user(user).build()));
    }

    @Override
    @Transactional
    public NotificationPreference updateNotificationPreferences(NotificationPreference preference) {
        User user = getAuthenticatedUser();
        NotificationPreference current = notificationPreferenceRepository.findByUser(user)
                .orElseGet(() -> NotificationPreference.builder().user(user).build());

        current.setMealReminders(preference.isMealReminders());
        current.setWorkoutReminders(preference.isWorkoutReminders());
        current.setWaterReminders(preference.isWaterReminders());
        current.setSleepReminders(preference.isSleepReminders());
        current.setDailyProgressReminders(preference.isDailyProgressReminders());
        current.setWeeklySummaryEmails(preference.isWeeklySummaryEmails());

        return notificationPreferenceRepository.save(current);
    }

    @Override
    @Transactional
    public void changePassword(String currentPassword, String newPassword) {
        User user = getAuthenticatedUser();
        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }
        if (newPassword == null || newPassword.length() < 6) {
            throw new BadRequestException("New password must be at least 6 characters");
        }
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> exportUserData() {
        User user = getAuthenticatedUser();
        Map<String, Object> export = new HashMap<>();

        export.put("user", Map.of(
                "fullName", user.getFullName(),
                "email", user.getEmail(),
                "registeredAt", user.getCreatedAt()
        ));

        userProfileRepository.findByUser(user).ifPresent(p -> export.put("profile", p));
        export.put("foodHistory", foodEntryRepository.findByUserAndDateOrderByTimeAsc(user, java.time.LocalDate.now().minusDays(30)));
        export.put("workoutHistory", workoutRepository.findByUserOrderByScheduledDateDesc(user));
        export.put("weightHistory", weightHistoryRepository.findByUserOrderByRecordedDateAsc(user));

        return export;
    }

    @Override
    @Transactional
    public void deleteUserAccount() {
        User user = getAuthenticatedUser();
        userRepository.delete(user);
    }
}
