package com.caloriecalcy.repository;

import com.caloriecalcy.entity.SleepLog;
import com.caloriecalcy.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface SleepLogRepository extends JpaRepository<SleepLog, Long> {
    List<SleepLog> findByUserOrderByLogDateDesc(User user);
    Optional<SleepLog> findByUserAndLogDate(User user, LocalDate logDate);
    List<SleepLog> findByUserIdAndLogDateBetweenOrderByLogDateAsc(Long userId, LocalDate startDate, LocalDate endDate);
}
