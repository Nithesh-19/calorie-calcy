package com.caloriecalcy.controller;

import com.caloriecalcy.dto.ApiResponse;
import com.caloriecalcy.dto.BodyMeasurementDTO;
import com.caloriecalcy.dto.WeightHistoryDTO;
import com.caloriecalcy.service.ProgressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/progress")
@RequiredArgsConstructor
public class ProgressController {

    private final ProgressService progressService;

    @PostMapping("/weight")
    public ResponseEntity<ApiResponse<WeightHistoryDTO>> logWeight(@Valid @RequestBody WeightHistoryDTO dto) {
        WeightHistoryDTO saved = progressService.logWeight(dto);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Weight recorded successfully", saved));
    }

    @GetMapping("/weight")
    public ResponseEntity<ApiResponse<List<WeightHistoryDTO>>> getWeightHistory() {
        return ResponseEntity.ok(ApiResponse.ok(progressService.getWeightHistory()));
    }

    @PostMapping("/measurements")
    public ResponseEntity<ApiResponse<BodyMeasurementDTO>> logMeasurement(@Valid @RequestBody BodyMeasurementDTO dto) {
        BodyMeasurementDTO saved = progressService.logMeasurement(dto);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Body measurement saved", saved));
    }

    @GetMapping("/measurements")
    public ResponseEntity<ApiResponse<List<BodyMeasurementDTO>>> getMeasurementHistory() {
        return ResponseEntity.ok(ApiResponse.ok(progressService.getMeasurementHistory()));
    }

    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAnalytics(
            @RequestParam(defaultValue = "7") int days) {
        return ResponseEntity.ok(ApiResponse.ok(progressService.getAnalytics(days)));
    }
}
