package com.caloriecalcy.repository;

import com.caloriecalcy.entity.AiConversation;
import com.caloriecalcy.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AiConversationRepository extends JpaRepository<AiConversation, Long> {
    List<AiConversation> findByUserOrderByUpdatedAtDesc(User user);
    Optional<AiConversation> findByIdAndUser(Long id, User user);
}
