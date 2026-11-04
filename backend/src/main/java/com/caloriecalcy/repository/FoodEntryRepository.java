package com.caloriecalcy.repository;

import com.caloriecalcy.entity.FoodEntry;
import com.caloriecalcy.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface FoodEntryRepository extends JpaRepository<FoodEntry, Long> {
    List<FoodEntry> findByUserAndDateOrderByTimeAsc(User user, LocalDate date);
    List<FoodEntry> findByUserIdAndDateBetweenOrderByDateAsc(Long userId, LocalDate startDate, LocalDate endDate);
    List<FoodEntry> findByUserAndIsFavoriteTrue(User user);
    
    @Query("SELECT SUM(f.calories) FROM FoodEntry f WHERE f.user.id = :userId AND f.date = :date")
    Double getTotalCaloriesForDate(@Param("userId") Long userId, @Param("date") LocalDate date);

    @Query("SELECT SUM(f.protein) FROM FoodEntry f WHERE f.user.id = :userId AND f.date = :date")
    Double getTotalProteinForDate(@Param("userId") Long userId, @Param("date") LocalDate date);

    @Query("SELECT SUM(f.carbs) FROM FoodEntry f WHERE f.user.id = :userId AND f.date = :date")
    Double getTotalCarbsForDate(@Param("userId") Long userId, @Param("date") LocalDate date);

    @Query("SELECT SUM(f.fat) FROM FoodEntry f WHERE f.user.id = :userId AND f.date = :date")
    Double getTotalFatForDate(@Param("userId") Long userId, @Param("date") LocalDate date);
}
