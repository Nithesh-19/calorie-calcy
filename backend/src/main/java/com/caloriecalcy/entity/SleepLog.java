package com.caloriecalcy.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "sleep_logs")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SleepLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private User user;

    private LocalDateTime sleepTime;
    private LocalDateTime wakeTime;

    @Column(nullable = false)
    private Integer durationMinutes;

    private Integer qualityScore; // 1-10

    private String notes;

    @Column(nullable = false)
    private LocalDate logDate;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
