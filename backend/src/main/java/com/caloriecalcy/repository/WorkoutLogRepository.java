package com.caloriecalcy.repository;

import com.caloriecalcy.entity.User;
import com.caloriecalcy.entity.WorkoutLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface WorkoutLogRepository extends JpaRepository<WorkoutLog, Long> {
    List<WorkoutLog> findByUserOrderByDateDesc(User user);
    List<WorkoutLog> findByUserAndDate(User user, LocalDate date);
}
