package com.caloriecalcy.service;

import com.caloriecalcy.entity.Achievement;
import com.caloriecalcy.entity.NotificationPreference;
import com.caloriecalcy.entity.UserAchievement;

import java.util.List;
import java.util.Map;

public interface SettingsService {
    NotificationPreference getNotificationPreferences();
    NotificationPreference updateNotificationPreferences(NotificationPreference preference);
    void changePassword(String currentPassword, String newPassword);
    Map<String, Object> exportUserData();
    void deleteUserAccount();
}
