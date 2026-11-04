package com.caloriecalcy.repository;

import com.caloriecalcy.entity.User;
import com.caloriecalcy.entity.WeightHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface WeightHistoryRepository extends JpaRepository<WeightHistory, Long> {
    List<WeightHistory> findByUserOrderByRecordedDateAsc(User user);
    List<WeightHistory> findByUserAndRecordedDateBetweenOrderByRecordedDateAsc(User user, LocalDate startDate, LocalDate endDate);
    Optional<WeightHistory> findFirstByUserOrderByRecordedDateDesc(User user);
}
