package com.caloriecalcy.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "achievements")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Achievement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String code;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String description;

    private String iconName;

    private String category; // WORKOUT, NUTRITION, HYDRATION, STREAK, WEIGHT

    private Integer targetCount;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
