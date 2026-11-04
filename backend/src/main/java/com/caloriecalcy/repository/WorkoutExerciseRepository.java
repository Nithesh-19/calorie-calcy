package com.caloriecalcy.repository;

import com.caloriecalcy.entity.Workout;
import com.caloriecalcy.entity.WorkoutExercise;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WorkoutExerciseRepository extends JpaRepository<WorkoutExercise, Long> {
    List<WorkoutExercise> findByWorkoutOrderByOrderIndexAsc(Workout workout);
}
