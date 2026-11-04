package com.caloriecalcy.repository;

import com.caloriecalcy.entity.BodyMeasurement;
import com.caloriecalcy.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BodyMeasurementRepository extends JpaRepository<BodyMeasurement, Long> {
    List<BodyMeasurement> findByUserOrderByRecordedDateDesc(User user);
    Optional<BodyMeasurement> findFirstByUserOrderByRecordedDateDesc(User user);
}
