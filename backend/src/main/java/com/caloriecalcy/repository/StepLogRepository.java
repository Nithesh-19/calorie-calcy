package com.caloriecalcy.repository;

import com.caloriecalcy.entity.StepLog;
import com.caloriecalcy.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface StepLogRepository extends JpaRepository<StepLog, Long> {
    List<StepLog> findByUserOrderByLogDateDesc(User user);
    Optional<StepLog> findByUserAndLogDate(User user, LocalDate logDate);
    List<StepLog> findByUserIdAndLogDateBetweenOrderByLogDateAsc(Long userId, LocalDate startDate, LocalDate endDate);
}
