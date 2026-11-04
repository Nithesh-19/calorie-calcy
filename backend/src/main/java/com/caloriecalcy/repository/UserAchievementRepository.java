package com.caloriecalcy.repository;

import com.caloriecalcy.entity.Achievement;
import com.caloriecalcy.entity.User;
import com.caloriecalcy.entity.UserAchievement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserAchievementRepository extends JpaRepository<UserAchievement, Long> {
    List<UserAchievement> findByUserOrderByUnlockedAtDesc(User user);
    boolean existsByUserAndAchievement(User user, Achievement achievement);
}
