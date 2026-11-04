package com.caloriecalcy.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "step_logs")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StepLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private User user;

    @Column(nullable = false)
    private Integer stepCount;

    private Double distanceKm;
    private Double caloriesBurned;

    @Column(nullable = false)
    private LocalDate logDate;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
