package com.caloriecalcy.dto;

import com.caloriecalcy.entity.enums.MuscleGroup;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkoutDTO {
    private Long id;
    private String name;
    private String type;
    private LocalDate scheduledDate;
    private Integer durationMinutes;
    private boolean completed;
    private LocalDateTime completedAt;
    private String notes;

    @Builder.Default
    private List<WorkoutExerciseDTO> exercises = new ArrayList<>();

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class WorkoutExerciseDTO {
        private Long id;
        private Long exerciseId;
        private String exerciseName;
        private MuscleGroup muscleGroup;
        private Integer sets;
        private Integer reps;
        private Double weightKg;
        private Integer restSeconds;
        private boolean completed;
        private String notes;
        private Integer orderIndex;
    }
}
