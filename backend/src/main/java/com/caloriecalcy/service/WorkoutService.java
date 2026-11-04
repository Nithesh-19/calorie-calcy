package com.caloriecalcy.service;

import com.caloriecalcy.dto.WorkoutDTO;
import com.caloriecalcy.entity.Exercise;
import com.caloriecalcy.entity.enums.MuscleGroup;

import java.time.LocalDate;
import java.util.List;

public interface WorkoutService {
    List<Exercise> getAllExercises(MuscleGroup muscleGroup, String search);
    List<WorkoutDTO> getWorkouts(LocalDate startDate, LocalDate endDate);
    WorkoutDTO createWorkout(WorkoutDTO dto);
    WorkoutDTO getWorkoutById(Long id);
    WorkoutDTO completeWorkout(Long id);
    void deleteWorkout(Long id);
    WorkoutDTO generatePersonalizedWorkout(String splitType);
}
