package com.caloriecalcy;

import com.caloriecalcy.dto.AuthRequest;
import com.caloriecalcy.dto.AuthResponse;
import com.caloriecalcy.dto.RegisterRequest;
import com.caloriecalcy.entity.User;
import com.caloriecalcy.exception.BadRequestException;
import com.caloriecalcy.repository.NotificationPreferenceRepository;
import com.caloriecalcy.repository.UserProfileRepository;
import com.caloriecalcy.repository.UserRepository;
import com.caloriecalcy.security.JwtTokenProvider;
import com.caloriecalcy.service.impl.AuthServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserProfileRepository userProfileRepository;

    @Mock
    private NotificationPreferenceRepository notificationPreferenceRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtTokenProvider tokenProvider;

    @InjectMocks
    private AuthServiceImpl authService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = User.builder()
                .id(1L)
                .fullName("Alex Morgan")
                .email("alex@example.com")
                .password("encodedPassword")
                .emailVerified(true)
                .build();
    }

    @Test
    @DisplayName("Should successfully register a new user")
    void testRegisterSuccess() {
        RegisterRequest req = RegisterRequest.builder()
                .fullName("Alex Morgan")
                .email("alex@example.com")
                .password("Password123!")
                .confirmPassword("Password123!")
                .build();

        when(userRepository.existsByEmail("alex@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Password123!")).thenReturn("encodedPassword");
        when(userRepository.save(any(User.class))).thenReturn(sampleUser);
        when(tokenProvider.generateTokenFromUsername("alex@example.com")).thenReturn("mock-jwt-token");

        AuthResponse res = authService.register(req);

        assertNotNull(res);
        assertEquals("mock-jwt-token", res.getToken());
        assertEquals("alex@example.com", res.getUser().getEmail());
        verify(userRepository).save(any(User.class));
    }

    @Test
    @DisplayName("Should reject registration when passwords do not match")
    void testRegisterPasswordMismatch() {
        RegisterRequest req = RegisterRequest.builder()
                .fullName("Alex Morgan")
                .email("alex@example.com")
                .password("Password123!")
                .confirmPassword("DifferentPassword!")
                .build();

        assertThrows(BadRequestException.class, () -> authService.register(req));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("Should reject registration if email is already taken")
    void testRegisterEmailAlreadyExists() {
        RegisterRequest req = RegisterRequest.builder()
                .fullName("Alex Morgan")
                .email("alex@example.com")
                .password("Password123!")
                .confirmPassword("Password123!")
                .build();

        when(userRepository.existsByEmail("alex@example.com")).thenReturn(true);

        assertThrows(BadRequestException.class, () -> authService.register(req));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("Should successfully authenticate user and return token")
    void testLoginSuccess() {
        AuthRequest req = AuthRequest.builder()
                .email("alex@example.com")
                .password("Password123!")
                .build();

        Authentication auth = mock(Authentication.class);
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);
        when(tokenProvider.generateToken(auth)).thenReturn("login-jwt-token");
        when(userRepository.findByEmail("alex@example.com")).thenReturn(Optional.of(sampleUser));
        when(userProfileRepository.findByUser(sampleUser)).thenReturn(Optional.empty());

        AuthResponse res = authService.login(req);

        assertNotNull(res);
        assertEquals("login-jwt-token", res.getToken());
        assertEquals("alex@example.com", res.getUser().getEmail());
    }
}
