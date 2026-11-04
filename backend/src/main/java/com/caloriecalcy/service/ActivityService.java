package com.caloriecalcy.service;

import com.caloriecalcy.dto.ActivityLogDTO;
import com.caloriecalcy.entity.enums.ActivityType;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface ActivityService {
    List<ActivityLogDTO> getActivitiesForDate(LocalDate date);
    ActivityLogDTO logActivity(ActivityLogDTO dto);
    void deleteActivity(Long id);
    List<Map<String, Object>> getSuggestedActivitiesForCalorieDeficit(double excessCalories);
}
