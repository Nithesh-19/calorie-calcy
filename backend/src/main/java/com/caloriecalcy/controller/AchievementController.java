package com.caloriecalcy.controller;

import com.caloriecalcy.dto.ApiResponse;
import com.caloriecalcy.service.AchievementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/achievements")
@RequiredArgsConstructor
public class AchievementController {

    private final AchievementService achievementService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAchievements() {
        return ResponseEntity.ok(ApiResponse.ok(achievementService.getUserAchievements()));
    }
}
