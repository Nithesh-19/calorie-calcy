package com.caloriecalcy.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiChatResponse {
    private Long conversationId;
    private Long messageId;
    private String role;
    private String content;
    private List<SearchSource> searchSources;
    private LocalDateTime timestamp;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SearchSource {
        private String title;
        private String uri;
        private String snippet;
    }
}
