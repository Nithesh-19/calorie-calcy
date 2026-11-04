package com.caloriecalcy.service.impl;

import com.caloriecalcy.dto.AiChatRequest;
import com.caloriecalcy.dto.AiChatResponse;
import com.caloriecalcy.entity.*;
import com.caloriecalcy.exception.ResourceNotFoundException;
import com.caloriecalcy.exception.UnauthorizedException;
import com.caloriecalcy.repository.*;
import com.caloriecalcy.service.AiCoachService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiCoachServiceImpl implements AiCoachService {

    private final AiConversationRepository conversationRepository;
    private final AiMessageRepository messageRepository;
    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final FoodEntryRepository foodEntryRepository;
    private final WorkoutRepository workoutRepository;
    private final ActivityLogRepository activityLogRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${app.gemini.api-key:}")
    private String geminiApiKey;

    @Value("${app.gemini.model:gemini-2.0-flash}")
    private String geminiModel;

    private User getAuthenticatedUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            throw new UnauthorizedException("User not authenticated");
        }
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Override
    @Transactional
    public AiChatResponse sendMessage(AiChatRequest request) {
        User user = getAuthenticatedUser();
        UserProfile profile = userProfileRepository.findByUser(user).orElse(null);

        // Get or create conversation
        AiConversation conversation;
        if (request.getConversationId() != null) {
            conversation = conversationRepository.findByIdAndUser(request.getConversationId(), user)
                    .orElseThrow(() -> new ResourceNotFoundException("Conversation not found"));
        } else {
            String title = request.getMessage().length() > 30
                    ? request.getMessage().substring(0, 30) + "..."
                    : request.getMessage();
            conversation = AiConversation.builder()
                    .user(user)
                    .title(title)
                    .build();
            conversation = conversationRepository.save(conversation);
        }

        // Save user message
        AiMessage userMsg = AiMessage.builder()
                .conversation(conversation)
                .role("user")
                .content(request.getMessage())
                .build();
        messageRepository.save(userMsg);

        // Generate AI response
        AiResponsePayload responsePayload = generateAiResponse(request.getMessage(), user, profile);

        // Save assistant message
        AiMessage assistantMsg = AiMessage.builder()
                .conversation(conversation)
                .role("assistant")
                .content(responsePayload.content())
                .searchSourcesJson(responsePayload.sourcesJson())
                .build();
        AiMessage savedAssistantMsg = messageRepository.save(assistantMsg);

        conversation.setUpdatedAt(LocalDateTime.now());
        conversationRepository.save(conversation);

        return AiChatResponse.builder()
                .conversationId(conversation.getId())
                .messageId(savedAssistantMsg.getId())
                .role("assistant")
                .content(responsePayload.content())
                .searchSources(responsePayload.sources())
                .timestamp(savedAssistantMsg.getCreatedAt())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<AiConversation> getUserConversations() {
        User user = getAuthenticatedUser();
        return conversationRepository.findByUserOrderByUpdatedAtDesc(user);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AiChatResponse> getConversationMessages(Long conversationId) {
        User user = getAuthenticatedUser();
        AiConversation conv = conversationRepository.findByIdAndUser(conversationId, user)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found"));

        return messageRepository.findByConversationOrderByCreatedAtAsc(conv).stream()
                .map(m -> {
                    List<AiChatResponse.SearchSource> sources = Collections.emptyList();
                    if (m.getSearchSourcesJson() != null && !m.getSearchSourcesJson().isEmpty()) {
                        try {
                            sources = Arrays.asList(objectMapper.readValue(m.getSearchSourcesJson(), AiChatResponse.SearchSource[].class));
                        } catch (Exception ignored) {}
                    }
                    return AiChatResponse.builder()
                            .conversationId(conv.getId())
                            .messageId(m.getId())
                            .role(m.getRole())
                            .content(m.getContent())
                            .searchSources(sources)
                            .timestamp(m.getCreatedAt())
                            .build();
                })
                .toList();
    }

    @Override
    @Transactional
    public void deleteConversation(Long conversationId) {
        User user = getAuthenticatedUser();
        AiConversation conv = conversationRepository.findByIdAndUser(conversationId, user)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found"));
        conversationRepository.delete(conv);
    }

    private AiResponsePayload generateAiResponse(String userPrompt, User user, UserProfile profile) {
        String systemContext = buildSystemContext(user, profile);

        // If Gemini API key is available, call Gemini API
        if (geminiApiKey != null && !geminiApiKey.trim().isEmpty()) {
            try {
                return callGeminiApi(userPrompt, systemContext);
            } catch (Exception e) {
                log.error("Gemini API call failed, falling back to intelligent assistant: {}", e.getMessage());
            }
        }

        // Contextual Fallback Response Generator
        return generateRuleBasedResponse(userPrompt, profile);
    }

    private String buildSystemContext(User user, UserProfile profile) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are CALCY AI, an intelligent, empathetic, science-based fitness and nutrition coach on the CALORIE CALCY platform. ");
        sb.append("Never give medical diagnoses or extreme diet/workout advice. Always maintain safety and encourage healthy consistency. ");
        if (profile != null) {
            sb.append("\nUser Context: ");
            sb.append("Name: ").append(user.getFullName()).append("; ");
            if (profile.getPrimaryGoal() != null) sb.append("Goal: ").append(profile.getPrimaryGoal()).append("; ");
            if (profile.getCurrentWeightKg() != null) sb.append("Weight: ").append(profile.getCurrentWeightKg()).append(" kg; ");
            if (profile.getTargetWeightKg() != null) sb.append("Target Weight: ").append(profile.getTargetWeightKg()).append(" kg; ");
            if (profile.getHeightCm() != null) sb.append("Height: ").append(profile.getHeightCm()).append(" cm; ");
            if (profile.getDailyCalorieTarget() != null) sb.append("Daily Calorie Target: ").append(profile.getDailyCalorieTarget()).append(" kcal; ");
            if (profile.getDietaryPreference() != null) sb.append("Diet Preference: ").append(profile.getDietaryPreference()).append("; ");
        }
        return sb.toString();
    }

    private AiResponsePayload callGeminiApi(String userPrompt, String systemContext) {
        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + geminiApiKey;

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = new HashMap<>();
        
        // System instruction
        Map<String, Object> systemInstruction = Map.of(
                "parts", List.of(Map.of("text", systemContext))
        );
        requestBody.put("system_instruction", systemInstruction);

        // User message
        Map<String, Object> content = Map.of(
                "role", "user",
                "parts", List.of(Map.of("text", userPrompt))
        );
        requestBody.put("contents", List.of(content));

        // Enable Google Search tool for search grounding
        Map<String, Object> googleSearchTool = Map.of("google_search", Collections.emptyMap());
        requestBody.put("tools", List.of(googleSearchTool));

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
        ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

        if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
            return parseGeminiResponse(response.getBody());
        }

        throw new RuntimeException("Unsuccessful response from Gemini API");
    }

    private AiResponsePayload parseGeminiResponse(String json) {
        try {
            JsonNode root = objectMapper.readTree(json);
            JsonNode candidate = root.path("candidates").get(0);
            String text = candidate.path("content").path("parts").get(0).path("text").asText();

            List<AiChatResponse.SearchSource> sources = new ArrayList<>();
            JsonNode groundingMetadata = candidate.path("groundingMetadata");
            if (!groundingMetadata.isMissingNode() && groundingMetadata.has("groundingChunks")) {
                for (JsonNode chunk : groundingMetadata.get("groundingChunks")) {
                    JsonNode web = chunk.path("web");
                    if (!web.isMissingNode()) {
                        sources.add(AiChatResponse.SearchSource.builder()
                                .title(web.path("title").asText("Web Source"))
                                .uri(web.path("uri").asText(""))
                                .snippet(web.path("title").asText())
                                .build());
                    }
                }
            }

            String sourcesJson = sources.isEmpty() ? null : objectMapper.writeValueAsString(sources);
            return new AiResponsePayload(text, sources, sourcesJson);
        } catch (Exception e) {
            log.error("Failed to parse Gemini response: {}", e.getMessage());
            return new AiResponsePayload("I reviewed your fitness query. Keep focusing on balanced macros, quality sleep, and consistent progressive overload!", Collections.emptyList(), null);
        }
    }

    private AiResponsePayload generateRuleBasedResponse(String prompt, UserProfile profile) {
        String lower = prompt.toLowerCase();
        StringBuilder reply = new StringBuilder();

        if (lower.contains("calorie") || lower.contains("macro") || lower.contains("food")) {
            reply.append("### 🥗 Nutrition & Calorie Insights\n\n");
            if (profile != null && profile.getDailyCalorieTarget() != null) {
                reply.append("Your current calibrated daily calorie target is **").append(profile.getDailyCalorieTarget()).append(" kcal** with roughly **")
                        .append(profile.getDailyProteinTarget() != null ? profile.getDailyProteinTarget() : 120).append("g protein**, **")
                        .append(profile.getDailyCarbTarget() != null ? profile.getDailyCarbTarget() : 200).append("g carbs**, and **")
                        .append(profile.getDailyFatTarget() != null ? profile.getDailyFatTarget() : 60).append("g fats**.\n\n");
            }
            reply.append("- **Protein Tip:** Aim for 1.6–2.2g per kg of bodyweight to support muscle preservation and recovery.\n");
            reply.append("- **Smart Swaps:** Incorporate whole foods like eggs, paneer, chicken breast, yellow dal, and sprouted moong for high satiety.\n");
            reply.append("- **Calorie Adherence:** Don't stress single high-calorie days; your weekly average matters most.\n");
        } else if (lower.contains("workout") || lower.contains("exercise") || lower.contains("routine") || lower.contains("push") || lower.contains("pull")) {
            reply.append("### 💪 Training & Workout Advice\n\n");
            reply.append("Consistency and **progressive overload** are the true drivers of transformation:\n\n");
            reply.append("1. **Compound Movements:** Focus on Bench Press, Squats, Deadlifts, and Overhead Presses 3–4 days a week.\n");
            reply.append("2. **Rep Ranges:** 6–10 reps for strength & hypertrophy, keeping 1–2 reps in reserve (RIR).\n");
            reply.append("3. **Rest Intervals:** Allow 90–120 seconds between heavy compound sets for complete nervous system recovery.\n");
        } else if (lower.contains("bmi") || lower.contains("bmr") || lower.contains("tdee")) {
            reply.append("### 📊 Energy Balance Breakdown\n\n");
            reply.append("- **BMR (Basal Metabolic Rate):** Calories your body requires just to sustain vital organs at complete rest.\n");
            reply.append("- **TDEE (Total Daily Energy Expenditure):** BMR multiplied by your physical activity level.\n");
            reply.append("- **Fat Loss Rule:** Maintain a moderate 300–500 kcal deficit under your TDEE without drastic starvation.\n");
        } else {
            reply.append("### ⚡ CALCY AI Coach\n\n");
            reply.append("Welcome! As your fitness coach, I'm here to help you optimize calorie tracking, structure your workouts, balance your macros, and keep your consistency high.\n\n");
            reply.append("Feel free to ask me:\n");
            reply.append("- *\"How do I hit my protein goal on a vegetarian diet?\"*\n");
            reply.append("- *\"I exceeded my calorie budget today, what should I do?\"*\n");
            reply.append("- *\"Give me a 4-day workout routine for muscle building.\"*\n");
        }

        reply.append("\n\n> *Note: CALCY AI provides fitness and wellness guidance and is not a medical professional. Consult a healthcare provider before making radical dietary or training changes.*");

        return new AiResponsePayload(reply.toString(), Collections.emptyList(), null);
    }

    private record AiResponsePayload(String content, List<AiChatResponse.SearchSource> sources, String sourcesJson) {}
}
