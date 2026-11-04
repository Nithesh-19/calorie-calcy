package com.caloriecalcy;

import com.caloriecalcy.dto.AiChatRequest;
import com.caloriecalcy.dto.AiChatResponse;
import com.caloriecalcy.entity.*;
import com.caloriecalcy.repository.*;
import com.caloriecalcy.service.impl.AiCoachServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AiCoachServiceTest {

    @Mock
    private AiConversationRepository conversationRepository;

    @Mock
    private AiMessageRepository messageRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserProfileRepository userProfileRepository;

    @Mock
    private FoodEntryRepository foodEntryRepository;

    @Mock
    private WorkoutRepository workoutRepository;

    @Mock
    private ActivityLogRepository activityLogRepository;

    @InjectMocks
    private AiCoachServiceImpl aiCoachService;

    private User sampleUser;
    private UserProfile sampleProfile;

    @BeforeEach
    void setUp() {
        sampleUser = User.builder()
                .id(1L)
                .email("athlete@example.com")
                .fullName("Alex Morgan")
                .build();

        sampleProfile = UserProfile.builder()
                .id(1L)
                .user(sampleUser)
                .dailyCalorieTarget(2100)
                .dailyProteinTarget(150)
                .dailyCarbTarget(200)
                .dailyFatTarget(65)
                .build();

        Authentication auth = mock(Authentication.class);
        when(auth.isAuthenticated()).thenReturn(true);
        when(auth.getName()).thenReturn("athlete@example.com");

        SecurityContext securityContext = mock(SecurityContext.class);
        when(securityContext.getAuthentication()).thenReturn(auth);
        SecurityContextHolder.setContext(securityContext);
    }

    @Test
    @DisplayName("Should generate intelligent rule-based response when external Gemini API is not configured")
    void testAiFallbackResponse() {
        when(userRepository.findByEmail("athlete@example.com")).thenReturn(Optional.of(sampleUser));
        when(userProfileRepository.findByUser(sampleUser)).thenReturn(Optional.of(sampleProfile));

        AiConversation conv = AiConversation.builder()
                .id(1L)
                .user(sampleUser)
                .title("What are my macros?")
                .build();

        when(conversationRepository.save(any(AiConversation.class))).thenReturn(conv);

        AiMessage savedAssistant = AiMessage.builder()
                .id(10L)
                .conversation(conv)
                .role("assistant")
                .content("Your current calibrated daily calorie target is 2100 kcal")
                .build();

        when(messageRepository.save(any(AiMessage.class))).thenReturn(savedAssistant);

        AiChatRequest req = AiChatRequest.builder()
                .message("What are my macros and calories?")
                .build();

        AiChatResponse response = aiCoachService.sendMessage(req);

        assertNotNull(response);
        assertEquals("assistant", response.getRole());
        assertNotNull(response.getContent());
        assertTrue(response.getContent().contains("2100"));
        verify(messageRepository, times(2)).save(any(AiMessage.class));
    }
}
