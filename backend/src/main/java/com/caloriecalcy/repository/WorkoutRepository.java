package com.caloriecalcy.repository;

import com.caloriecalcy.entity.User;
import com.caloriecalcy.entity.Workout;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface WorkoutRepository extends JpaRepository<Workout, Long> {
    List<Workout> findByUserOrderByScheduledDateDesc(User user);
    List<Workout> findByUserAndScheduledDate(User user, LocalDate scheduledDate);
    List<Workout> findByUserAndScheduledDateBetweenOrderByScheduledDateAsc(User user, LocalDate startDate, LocalDate endDate);
    Optional<Workout> findByIdAndUser(Long id, User user);
}
