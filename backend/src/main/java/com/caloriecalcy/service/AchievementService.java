package com.caloriecalcy.service;

import com.caloriecalcy.entity.Achievement;
import com.caloriecalcy.entity.UserAchievement;

import java.util.List;
import java.util.Map;

public interface AchievementService {
    List<Map<String, Object>> getUserAchievements();
    void checkAndUnlockAchievements();
}
