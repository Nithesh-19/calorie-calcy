package com.caloriecalcy.repository;

import com.caloriecalcy.entity.DietPlan;
import com.caloriecalcy.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DietPlanRepository extends JpaRepository<DietPlan, Long> {
    List<DietPlan> findByUserOrderByCreatedAtDesc(User user);
    Optional<DietPlan> findByUserAndIsActiveTrue(User user);
    Optional<DietPlan> findByIdAndUser(Long id, User user);
}
