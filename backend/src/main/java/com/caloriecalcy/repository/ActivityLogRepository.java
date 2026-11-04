package com.caloriecalcy.repository;

import com.caloriecalcy.entity.ActivityLog;
import com.caloriecalcy.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {
    List<ActivityLog> findByUserAndDateOrderByTimeAsc(User user, LocalDate date);
    List<ActivityLog> findByUserIdAndDateBetweenOrderByDateAsc(Long userId, LocalDate startDate, LocalDate endDate);
    
    @Query("SELECT SUM(a.caloriesBurned) FROM ActivityLog a WHERE a.user.id = :userId AND a.date = :date")
    Double getTotalCaloriesBurnedForDate(@Param("userId") Long userId, @Param("date") LocalDate date);
}
