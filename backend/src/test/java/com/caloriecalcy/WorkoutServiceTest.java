package com.caloriecalcy;

import com.caloriecalcy.dto.WorkoutDTO;
import com.caloriecalcy.entity.*;
import com.caloriecalcy.entity.enums.Difficulty;
import com.caloriecalcy.entity.enums.MuscleGroup;
import com.caloriecalcy.repository.*;
import com.caloriecalcy.service.impl.WorkoutServiceImpl;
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

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WorkoutServiceTest {

    @Mock
    private WorkoutRepository workoutRepository;

    @Mock
    private WorkoutExerciseRepository workoutExerciseRepository;

    @Mock
    private ExerciseRepository exerciseRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private WorkoutServiceImpl workoutService;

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
    @DisplayName("Should generate Push routine from pre-seeded exercise library")
    void testGenerateWorkoutRoutine() {
        when(userRepository.findByEmail("athlete@example.com")).thenReturn(Optional.of(sampleUser));

        Exercise bench = Exercise.builder()
                .id(1L)
                .name("Barbell Bench Press")
                .muscleGroup(MuscleGroup.CHEST)
                .difficulty(Difficulty.INTERMEDIATE)
                .build();

        when(exerciseRepository.findAll()).thenReturn(List.of(bench));

        Workout savedWorkout = Workout.builder()
                .id(10L)
                .user(sampleUser)
                .name("Push Day Routine")
                .scheduledDate(LocalDate.now())
                .isCompleted(false)
                .exercises(new ArrayList<>())
                .build();

        when(workoutRepository.save(any(Workout.class))).thenReturn(savedWorkout);

        WorkoutDTO dto = workoutService.generatePersonalizedWorkout("PUSH");

        assertNotNull(dto);
        assertEquals("Push Day Routine", dto.getName());
        verify(workoutRepository).save(any(Workout.class));
    }

    @Test
    @DisplayName("Should mark workout as completed and timestamp it")
    void testCompleteWorkout() {
        when(userRepository.findByEmail("athlete@example.com")).thenReturn(Optional.of(sampleUser));

        Workout workout = Workout.builder()
                .id(5L)
                .user(sampleUser)
                .name("Leg Day")
                .isCompleted(false)
                .build();

        when(workoutRepository.findByIdAndUser(5L, sampleUser)).thenReturn(Optional.of(workout));
        when(workoutRepository.save(workout)).thenReturn(workout);

        workoutService.completeWorkout(5L);

        assertTrue(workout.isCompleted());
        assertNotNull(workout.getCompletedAt());
        verify(workoutRepository).save(workout);
    }
}
