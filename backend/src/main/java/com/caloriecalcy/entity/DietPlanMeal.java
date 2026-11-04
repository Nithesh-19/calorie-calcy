package com.caloriecalcy.entity;

import com.caloriecalcy.entity.enums.MealCategory;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "diet_plan_meals")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DietPlanMeal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "diet_plan_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private DietPlan dietPlan;

    private Integer dayNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MealCategory mealCategory;

    @Column(nullable = false)
    private String foodName;

    private Double quantity;

    private String unit;

    private Double calories;

    private Double protein;

    private Double carbs;

    private Double fat;

    @Column(columnDefinition = "TEXT")
    private String instructions;

    @Column(columnDefinition = "TEXT")
    private String alternatives;
}
