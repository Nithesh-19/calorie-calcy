package com.caloriecalcy.entity;

import com.caloriecalcy.entity.enums.*;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_profiles")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private User user;

    private LocalDate dateOfBirth;

    @Enumerated(EnumType.STRING)
    private Gender gender;

    private Double heightCm;

    private Double currentWeightKg;

    private Double targetWeightKg;

    private Double bodyFatPercentage;

    @Enumerated(EnumType.STRING)
    private FitnessGoal primaryGoal;

    @Enumerated(EnumType.STRING)
    private ExperienceLevel experienceLevel;

    @Enumerated(EnumType.STRING)
    private ActivityLevel activityLevel;

    @Enumerated(EnumType.STRING)
    private WorkoutLocation workoutLocation;

    private Integer workoutDaysPerWeek;

    @Enumerated(EnumType.STRING)
    private DietaryPreference dietaryPreference;

    @Column(columnDefinition = "TEXT")
    private String foodAllergies;

    @Column(columnDefinition = "TEXT")
    private String foodRestrictions;

    @Column(columnDefinition = "TEXT")
    private String foodPreferences;

    private Double dailyFoodBudget;

    private Integer dailyCalorieTarget;

    private Integer dailyProteinTarget;

    private Integer dailyCarbTarget;

    private Integer dailyFatTarget;

    private Double dailyWaterTarget;

    private Integer dailyStepTarget;

    @Column(nullable = false)
    private boolean onboardingCompleted = false;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
