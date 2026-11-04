package com.caloriecalcy.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "workout_exercises")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkoutExercise {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "workout_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Workout workout;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exercise_id")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Exercise exercise;

    private Integer sets;

    private Integer reps;

    private Double weight;

    private Integer restSeconds;

    @Column(nullable = false)
    private boolean isCompleted = false;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(nullable = false)
    private Integer orderIndex = 0;
}
