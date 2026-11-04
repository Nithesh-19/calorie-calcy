package com.caloriecalcy.entity;

import com.caloriecalcy.entity.enums.MealCategory;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Table(name = "food_entries")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FoodEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private User user;

    @Column(nullable = false)
    private String foodName;

    private Double quantity;

    private String unit;

    private Double calories;

    private Double protein;

    private Double carbs;

    private Double fat;

    private Double fiber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MealCategory mealCategory;

    @Column(nullable = false)
    private LocalDate date;

    private LocalTime time;

    @Column(nullable = false)
    private boolean isManualEntry = true;

    @Column(nullable = false)
    private boolean isFavorite = false;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
