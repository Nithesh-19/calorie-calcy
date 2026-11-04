package com.caloriecalcy.controller;

import com.caloriecalcy.dto.AiChatRequest;
import com.caloriecalcy.dto.AiChatResponse;
import com.caloriecalcy.dto.ApiResponse;
import com.caloriecalcy.entity.AiConversation;
import com.caloriecalcy.service.AiCoachService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiCoachController {

    private final AiCoachService aiCoachService;

    @PostMapping("/chat")
    public ResponseEntity<ApiResponse<AiChatResponse>> chat(@Valid @RequestBody AiChatRequest request) {
        AiChatResponse response = aiCoachService.sendMessage(request);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/conversations")
    public ResponseEntity<ApiResponse<List<AiConversation>>> getConversations() {
        return ResponseEntity.ok(ApiResponse.ok(aiCoachService.getUserConversations()));
    }

    @GetMapping("/conversations/{id}/messages")
    public ResponseEntity<ApiResponse<List<AiChatResponse>>> getMessages(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(aiCoachService.getConversationMessages(id)));
    }

    @DeleteMapping("/conversations/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteConversation(@PathVariable Long id) {
        aiCoachService.deleteConversation(id);
        return ResponseEntity.ok(ApiResponse.ok("Conversation cleared", null));
    }
}
