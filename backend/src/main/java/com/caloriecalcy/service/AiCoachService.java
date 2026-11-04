package com.caloriecalcy.service;

import com.caloriecalcy.dto.AiChatRequest;
import com.caloriecalcy.dto.AiChatResponse;
import com.caloriecalcy.entity.AiConversation;

import java.util.List;

public interface AiCoachService {
    AiChatResponse sendMessage(AiChatRequest request);
    List<AiConversation> getUserConversations();
    List<AiChatResponse> getConversationMessages(Long conversationId);
    void deleteConversation(Long conversationId);
}
