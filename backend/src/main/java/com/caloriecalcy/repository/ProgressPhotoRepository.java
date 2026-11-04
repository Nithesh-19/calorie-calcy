package com.caloriecalcy.repository;

import com.caloriecalcy.entity.ProgressPhoto;
import com.caloriecalcy.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProgressPhotoRepository extends JpaRepository<ProgressPhoto, Long> {
    List<ProgressPhoto> findByUserOrderByPhotoDateDescCreatedAtDesc(User user);
    Optional<ProgressPhoto> findByIdAndUser(Long id, User user);
    void deleteByUser(User user);
}
