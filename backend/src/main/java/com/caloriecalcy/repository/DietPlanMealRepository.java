package com.caloriecalcy.repository;

import com.caloriecalcy.entity.DietPlan;
import com.caloriecalcy.entity.DietPlanMeal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DietPlanMealRepository extends JpaRepository<DietPlanMeal, Long> {
    List<DietPlanMeal> findByDietPlanOrderByDayNumberAscMealCategoryAsc(DietPlan dietPlan);
    List<DietPlanMeal> findByDietPlanAndDayNumber(DietPlan dietPlan, Integer dayNumber);
}
