package com.caloriecalcy;

import com.caloriecalcy.dto.ProgressPhotoDTO;
import com.caloriecalcy.entity.ProgressPhoto;
import com.caloriecalcy.entity.User;
import com.caloriecalcy.exception.BadRequestException;
import com.caloriecalcy.repository.ProgressPhotoRepository;
import com.caloriecalcy.repository.UserRepository;
import com.caloriecalcy.service.impl.ProgressPhotoServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProgressPhotoServiceTest {

    @Mock
    private ProgressPhotoRepository progressPhotoRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ProgressPhotoServiceImpl photoService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = User.builder()
                .id(1L)
                .email("athlete@example.com")
                .fullName("Alex Morgan")
                .build();

        Authentication auth = mock(Authentication.class);
        when(auth.isAuthenticated()).thenReturn(true);
        when(auth.getName()).thenReturn("athlete@example.com");

        SecurityContext securityContext = mock(SecurityContext.class);
        when(securityContext.getAuthentication()).thenReturn(auth);
        SecurityContextHolder.setContext(securityContext);
    }

    @Test
    @DisplayName("Should upload photo successfully with valid image")
    void testUploadPhotoSuccess() {
        when(userRepository.findByEmail("athlete@example.com")).thenReturn(Optional.of(sampleUser));

        MockMultipartFile file = new MockMultipartFile(
                "file", "progress.jpg", "image/jpeg", "fake image bytes".getBytes()
        );

        ProgressPhoto saved = ProgressPhoto.builder()
                .id(10L)
                .user(sampleUser)
                .photoDate(LocalDate.now())
                .tag("BEFORE")
                .weightKg(75.0)
                .fileName("user_1_test.jpg")
                .fileType("image/jpeg")
                .notes("Week 1")
                .build();

        when(progressPhotoRepository.save(any(ProgressPhoto.class))).thenReturn(saved);

        ProgressPhotoDTO dto = photoService.uploadPhoto(file, LocalDate.now(), "BEFORE", 75.0, "Week 1");

        assertNotNull(dto);
        assertEquals(10L, dto.getId());
        assertEquals("BEFORE", dto.getTag());
        assertEquals(75.0, dto.getWeightKg());
        verify(progressPhotoRepository).save(any(ProgressPhoto.class));
    }

    @Test
    @DisplayName("Should reject invalid file extensions")
    void testUploadPhotoInvalidExtension() {
        when(userRepository.findByEmail("athlete@example.com")).thenReturn(Optional.of(sampleUser));

        MockMultipartFile file = new MockMultipartFile(
                "file", "script.exe", "application/octet-stream", "bad bytes".getBytes()
        );

        assertThrows(BadRequestException.class, () ->
                photoService.uploadPhoto(file, LocalDate.now(), "BEFORE", 75.0, "Invalid file")
        );

        verify(progressPhotoRepository, never()).save(any(ProgressPhoto.class));
    }

    @Test
    @DisplayName("Should list authenticated user's progress photos")
    void testGetUserPhotos() {
        when(userRepository.findByEmail("athlete@example.com")).thenReturn(Optional.of(sampleUser));

        ProgressPhoto p1 = ProgressPhoto.builder()
                .id(1L)
                .user(sampleUser)
                .photoDate(LocalDate.now())
                .tag("BEFORE")
                .fileName("p1.jpg")
                .build();

        when(progressPhotoRepository.findByUserOrderByPhotoDateDescCreatedAtDesc(sampleUser))
                .thenReturn(List.of(p1));

        List<ProgressPhotoDTO> list = photoService.getUserPhotos();

        assertNotNull(list);
        assertEquals(1, list.size());
        assertEquals(1L, list.get(0).getId());
    }

    @Test
    @DisplayName("Should delete photo belonging to authenticated user")
    void testDeletePhoto() {
        when(userRepository.findByEmail("athlete@example.com")).thenReturn(Optional.of(sampleUser));

        ProgressPhoto p1 = ProgressPhoto.builder()
                .id(5L)
                .user(sampleUser)
                .fileName("p5.jpg")
                .build();

        when(progressPhotoRepository.findByIdAndUser(5L, sampleUser)).thenReturn(Optional.of(p1));

        photoService.deletePhoto(5L);

        verify(progressPhotoRepository).delete(p1);
    }
}
