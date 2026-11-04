package com.caloriecalcy.repository;

import com.caloriecalcy.entity.User;
import com.caloriecalcy.entity.WaterLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface WaterLogRepository extends JpaRepository<WaterLog, Long> {
    List<WaterLog> findByUserAndLogDateOrderByLogTimeAsc(User user, LocalDate logDate);
    List<WaterLog> findByUserIdAndLogDateBetweenOrderByLogDateAsc(Long userId, LocalDate startDate, LocalDate endDate);

    @Query("SELECT SUM(w.amountMl) FROM WaterLog w WHERE w.user.id = :userId AND w.logDate = :date")
    Integer getTotalWaterForDate(@Param("userId") Long userId, @Param("date") LocalDate date);
}
