package com.caloriecalcy.controller;

import com.caloriecalcy.dto.ApiResponse;
import com.caloriecalcy.dto.SleepLogDTO;
import com.caloriecalcy.dto.StepLogDTO;
import com.caloriecalcy.dto.WaterLogDTO;
import com.caloriecalcy.service.HealthTrackersService;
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
@RequestMapping("/api")
@RequiredArgsConstructor
public class HealthTrackersController {

    private final HealthTrackersService trackersService;

    // --- Water ---
    @PostMapping("/water")
    public ResponseEntity<ApiResponse<WaterLogDTO>> logWater(@Valid @RequestBody WaterLogDTO dto) {
        WaterLogDTO saved = trackersService.logWater(dto);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Water intake logged", saved));
    }

    @GetMapping("/water")
    public ResponseEntity<ApiResponse<List<WaterLogDTO>>> getWater(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate target = (date != null) ? date : LocalDate.now();
        return ResponseEntity.ok(ApiResponse.ok(trackersService.getWaterLogs(target)));
    }

    @GetMapping("/water/summary")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getWaterSummary(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate target = (date != null) ? date : LocalDate.now();
        return ResponseEntity.ok(ApiResponse.ok(trackersService.getWaterSummary(target)));
    }

    // --- Sleep ---
    @PostMapping("/sleep")
    public ResponseEntity<ApiResponse<SleepLogDTO>> logSleep(@Valid @RequestBody SleepLogDTO dto) {
        SleepLogDTO saved = trackersService.logSleep(dto);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Sleep record saved", saved));
    }

    @GetMapping("/sleep")
    public ResponseEntity<ApiResponse<List<SleepLogDTO>>> getSleep(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(ApiResponse.ok(trackersService.getSleepHistory(startDate, endDate)));
    }

    @GetMapping("/sleep/today")
    public ResponseEntity<ApiResponse<SleepLogDTO>> getTodaySleep(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate target = (date != null) ? date : LocalDate.now();
        return ResponseEntity.ok(ApiResponse.ok(trackersService.getTodaySleep(target)));
    }

    // --- Steps ---
    @PostMapping("/steps")
    public ResponseEntity<ApiResponse<StepLogDTO>> logSteps(@Valid @RequestBody StepLogDTO dto) {
        StepLogDTO saved = trackersService.logSteps(dto);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Steps recorded", saved));
    }

    @GetMapping("/steps")
    public ResponseEntity<ApiResponse<List<StepLogDTO>>> getSteps(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(ApiResponse.ok(trackersService.getStepHistory(startDate, endDate)));
    }

    @GetMapping("/steps/today")
    public ResponseEntity<ApiResponse<StepLogDTO>> getTodaySteps(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate target = (date != null) ? date : LocalDate.now();
        return ResponseEntity.ok(ApiResponse.ok(trackersService.getTodaySteps(target)));
    }
}
