package com.caloriecalcy.controller;

import com.caloriecalcy.dto.ApiResponse;
import com.caloriecalcy.dto.WorkoutDTO;
import com.caloriecalcy.entity.Exercise;
import com.caloriecalcy.entity.enums.MuscleGroup;
import com.caloriecalcy.service.WorkoutService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class WorkoutController {

    private final WorkoutService workoutService;

    @GetMapping("/exercises")
    public ResponseEntity<ApiResponse<List<Exercise>>> getExercises(
            @RequestParam(required = false) MuscleGroup muscleGroup,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(ApiResponse.ok(workoutService.getAllExercises(muscleGroup, search)));
    }

    @GetMapping("/workouts")
    public ResponseEntity<ApiResponse<List<WorkoutDTO>>> getWorkouts(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(ApiResponse.ok(workoutService.getWorkouts(startDate, endDate)));
    }

    @PostMapping("/workouts")
    public ResponseEntity<ApiResponse<WorkoutDTO>> createWorkout(@Valid @RequestBody WorkoutDTO dto) {
        WorkoutDTO created = workoutService.createWorkout(dto);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Workout created successfully", created));
    }

    @GetMapping("/workouts/{id}")
    public ResponseEntity<ApiResponse<WorkoutDTO>> getWorkout(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(workoutService.getWorkoutById(id)));
    }

    @PostMapping("/workouts/{id}/complete")
    public ResponseEntity<ApiResponse<WorkoutDTO>> completeWorkout(@PathVariable Long id) {
        WorkoutDTO completed = workoutService.completeWorkout(id);
        return ResponseEntity.ok(ApiResponse.ok("Workout marked as complete", completed));
    }

    @DeleteMapping("/workouts/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteWorkout(@PathVariable Long id) {
        workoutService.deleteWorkout(id);
        return ResponseEntity.ok(ApiResponse.ok("Workout deleted", null));
    }

    @PostMapping("/workouts/generate")
    public ResponseEntity<ApiResponse<WorkoutDTO>> generateWorkout(
            @RequestParam(defaultValue = "PUSH") String splitType) {
        WorkoutDTO generated = workoutService.generatePersonalizedWorkout(splitType);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Workout generated", generated));
    }
}
