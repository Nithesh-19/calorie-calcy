package com.caloriecalcy.controller;

import com.caloriecalcy.dto.ActivityLogDTO;
import com.caloriecalcy.dto.ApiResponse;
import com.caloriecalcy.service.ActivityService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/activities")
@RequiredArgsConstructor
public class ActivityController {

    private final ActivityService activityService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ActivityLogDTO>>> getActivities(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate targetDate = (date != null) ? date : LocalDate.now();
        List<ActivityLogDTO> list = activityService.getActivitiesForDate(targetDate);
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ActivityLogDTO>> logActivity(@Valid @RequestBody ActivityLogDTO dto) {
        ActivityLogDTO saved = activityService.logActivity(dto);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Activity logged successfully", saved));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteActivity(@PathVariable Long id) {
        activityService.deleteActivity(id);
        return ResponseEntity.ok(ApiResponse.ok("Activity deleted", null));
    }

    @GetMapping("/suggestions")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getSuggestions(
            @RequestParam(defaultValue = "300") double excessCalories) {
        return ResponseEntity.ok(ApiResponse.ok(activityService.getSuggestedActivitiesForCalorieDeficit(excessCalories)));
    }
}
