package com.caloriecalcy.repository;

import com.caloriecalcy.entity.Exercise;
import com.caloriecalcy.entity.User;
import com.caloriecalcy.entity.enums.MuscleGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExerciseRepository extends JpaRepository<Exercise, Long> {
    List<Exercise> findByMuscleGroup(MuscleGroup muscleGroup);
    List<Exercise> findByNameContainingIgnoreCase(String name);
    List<Exercise> findByIsCustomFalseOrCreatedBy(User user);
}
