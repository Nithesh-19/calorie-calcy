package com.caloriecalcy.service.impl;

import com.caloriecalcy.dto.WorkoutDTO;
import com.caloriecalcy.entity.*;
import com.caloriecalcy.entity.enums.Difficulty;
import com.caloriecalcy.entity.enums.MuscleGroup;
import com.caloriecalcy.exception.ResourceNotFoundException;
import com.caloriecalcy.exception.UnauthorizedException;
import com.caloriecalcy.repository.*;
import com.caloriecalcy.service.WorkoutService;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class WorkoutServiceImpl implements WorkoutService {

    private final WorkoutRepository workoutRepository;
    private final WorkoutExerciseRepository workoutExerciseRepository;
    private final ExerciseRepository exerciseRepository;
    private final UserRepository userRepository;

    @PostConstruct
    public void seedInitialExercises() {
        if (exerciseRepository.count() == 0) {
            List<Exercise> defaultExercises = List.of(
                    Exercise.builder().name("Barbell Bench Press").muscleGroup(MuscleGroup.CHEST).difficulty(Difficulty.INTERMEDIATE).equipment("Barbell, Bench").instructions("Lie on bench, grip barbell slightly wider than shoulder width, lower bar to mid-chest, press up.").build(),
                    Exercise.builder().name("Incline Dumbbell Press").muscleGroup(MuscleGroup.CHEST).difficulty(Difficulty.BEGINNER).equipment("Dumbbells, Incline Bench").instructions("Press dumbbells overhead with palms facing away, control descent.").build(),
                    Exercise.builder().name("Push-ups").muscleGroup(MuscleGroup.CHEST).difficulty(Difficulty.BEGINNER).equipment("Bodyweight").instructions("Maintain a rigid plank, lower chest to floor, explode up.").build(),

                    Exercise.builder().name("Barbell Deadlift").muscleGroup(MuscleGroup.BACK).difficulty(Difficulty.ADVANCED).equipment("Barbell").instructions("Hinge at hips, keep spine neutral, lift bar driving through heels.").build(),
                    Exercise.builder().name("Pull-ups / Chin-ups").muscleGroup(MuscleGroup.BACK).difficulty(Difficulty.INTERMEDIATE).equipment("Pull-up Bar").instructions("Hang from bar, pull chest to bar leading with elbows, slow descent.").build(),
                    Exercise.builder().name("Seated Cable Row").muscleGroup(MuscleGroup.BACK).difficulty(Difficulty.BEGINNER).equipment("Cable Machine").instructions("Pull handle to abdomen, squeeze shoulder blades together.").build(),

                    Exercise.builder().name("Overhead Barbell Press").muscleGroup(MuscleGroup.SHOULDERS).difficulty(Difficulty.INTERMEDIATE).equipment("Barbell").instructions("Press bar overhead locking arms, lower with control to clavicle.").build(),
                    Exercise.builder().name("Dumbbell Lateral Raise").muscleGroup(MuscleGroup.SHOULDERS).difficulty(Difficulty.BEGINNER).equipment("Dumbbells").instructions("Raise arms out to sides until parallel to floor with slight elbow bend.").build(),

                    Exercise.builder().name("Barbell Bicep Curl").muscleGroup(MuscleGroup.ARMS).difficulty(Difficulty.BEGINNER).equipment("Barbell").instructions("Curl weight toward chest keeping elbows pinned to sides.").build(),
                    Exercise.builder().name("Tricep Rope Pushdown").muscleGroup(MuscleGroup.ARMS).difficulty(Difficulty.BEGINNER).equipment("Cable Machine").instructions("Extend arms downward spreading rope at the bottom.").build(),

                    Exercise.builder().name("Barbell Back Squat").muscleGroup(MuscleGroup.LEGS).difficulty(Difficulty.INTERMEDIATE).equipment("Barbell, Squat Rack").instructions("Descend until hips below knees, chest proud, drive up through mid-foot.").build(),
                    Exercise.builder().name("Romanian Deadlift").muscleGroup(MuscleGroup.LEGS).difficulty(Difficulty.INTERMEDIATE).equipment("Barbell / Dumbbells").instructions("Push hips back with soft knees feeling hamstring stretch, squeeze glutes to return.").build(),
                    Exercise.builder().name("Walking Lunges").muscleGroup(MuscleGroup.LEGS).difficulty(Difficulty.BEGINNER).equipment("Dumbbells / Bodyweight").instructions("Step forward lowering back knee near floor, push up to next step.").build(),

                    Exercise.builder().name("Hanging Leg Raise").muscleGroup(MuscleGroup.CORE).difficulty(Difficulty.INTERMEDIATE).equipment("Pull-up Bar").instructions("Hang and lift legs to horizontal without swinging.").build(),
                    Exercise.builder().name("Plank").muscleGroup(MuscleGroup.CORE).difficulty(Difficulty.BEGINNER).equipment("Mat").instructions("Hold forearm plank keeping glutes squeezed and spine straight.").build()
            );
            exerciseRepository.saveAll(defaultExercises);
        }
    }

    private User getAuthenticatedUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            throw new UnauthorizedException("User not authenticated");
        }
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Exercise> getAllExercises(MuscleGroup muscleGroup, String search) {
        if (search != null && !search.trim().isEmpty()) {
            return exerciseRepository.findByNameContainingIgnoreCase(search.trim());
        }
        if (muscleGroup != null) {
            return exerciseRepository.findByMuscleGroup(muscleGroup);
        }
        return exerciseRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public List<WorkoutDTO> getWorkouts(LocalDate startDate, LocalDate endDate) {
        User user = getAuthenticatedUser();
        LocalDate start = (startDate != null) ? startDate : LocalDate.now().minusDays(7);
        LocalDate end = (endDate != null) ? endDate : LocalDate.now().plusDays(7);

        return workoutRepository.findByUserAndScheduledDateBetweenOrderByScheduledDateAsc(user, start, end).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    @Transactional
    public WorkoutDTO createWorkout(WorkoutDTO dto) {
        User user = getAuthenticatedUser();

        Workout workout = Workout.builder()
                .user(user)
                .name(dto.getName().trim())
                .type(dto.getType() != null ? dto.getType() : "Custom Routine")
                .scheduledDate(dto.getScheduledDate() != null ? dto.getScheduledDate() : LocalDate.now())
                .duration(dto.getDurationMinutes() != null ? dto.getDurationMinutes() : 45)
                .isCompleted(dto.isCompleted())
                .notes(dto.getNotes())
                .build();

        Workout savedWorkout = workoutRepository.save(workout);

        List<WorkoutExercise> exercises = new ArrayList<>();
        if (dto.getExercises() != null) {
            for (int i = 0; i < dto.getExercises().size(); i++) {
                WorkoutDTO.WorkoutExerciseDTO exDTO = dto.getExercises().get(i);
                Exercise exercise = null;
                if (exDTO.getExerciseId() != null) {
                    exercise = exerciseRepository.findById(exDTO.getExerciseId()).orElse(null);
                }

                WorkoutExercise we = WorkoutExercise.builder()
                        .workout(savedWorkout)
                        .exercise(exercise)
                        .sets(exDTO.getSets() != null ? exDTO.getSets() : 3)
                        .reps(exDTO.getReps() != null ? exDTO.getReps() : 10)
                        .weight(exDTO.getWeightKg() != null ? exDTO.getWeightKg() : 0.0)
                        .restSeconds(exDTO.getRestSeconds() != null ? exDTO.getRestSeconds() : 60)
                        .isCompleted(exDTO.isCompleted())
                        .notes(exDTO.getNotes())
                        .orderIndex(i + 1)
                        .build();
                exercises.add(we);
            }
            workoutExerciseRepository.saveAll(exercises);
        }

        savedWorkout.setExercises(exercises);
        return mapToDTO(savedWorkout);
    }

    @Override
    @Transactional(readOnly = true)
    public WorkoutDTO getWorkoutById(Long id) {
        User user = getAuthenticatedUser();
        Workout workout = workoutRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Workout not found"));
        return mapToDTO(workout);
    }

    @Override
    @Transactional
    public WorkoutDTO completeWorkout(Long id) {
        User user = getAuthenticatedUser();
        Workout workout = workoutRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Workout not found"));

        workout.setCompleted(true);
        workout.setCompletedAt(LocalDateTime.now());
        if (workout.getExercises() != null) {
            workout.getExercises().forEach(e -> e.setCompleted(true));
        }

        return mapToDTO(workoutRepository.save(workout));
    }

    @Override
    @Transactional
    public void deleteWorkout(Long id) {
        User user = getAuthenticatedUser();
        Workout workout = workoutRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Workout not found"));
        workoutRepository.delete(workout);
    }

    @Override
    @Transactional
    public WorkoutDTO generatePersonalizedWorkout(String splitType) {
        String split = (splitType != null) ? splitType.toUpperCase() : "PUSH";
        String name = switch (split) {
            case "PULL" -> "Back & Biceps Power (Pull Day)";
            case "LEGS" -> "Leg Hypertrophy & Glutes (Leg Day)";
            case "UPPER" -> "Upper Body Sculpt";
            case "LOWER" -> "Lower Body Strength";
            case "FULL_BODY" -> "Total Body Conditioning";
            default -> "Chest, Shoulders & Triceps (Push Day)";
        };

        WorkoutDTO workoutDTO = WorkoutDTO.builder()
                .name(name)
                .type(split)
                .scheduledDate(LocalDate.now())
                .durationMinutes(50)
                .completed(false)
                .build();

        List<WorkoutDTO.WorkoutExerciseDTO> exercises = new ArrayList<>();
        List<Exercise> all = exerciseRepository.findAll();

        if (split.contains("PULL")) {
            addExIfExists(exercises, all, "Pull-ups / Chin-ups", 3, 8, 0.0);
            addExIfExists(exercises, all, "Barbell Deadlift", 3, 6, 60.0);
            addExIfExists(exercises, all, "Seated Cable Row", 3, 12, 45.0);
            addExIfExists(exercises, all, "Barbell Bicep Curl", 3, 10, 20.0);
        } else if (split.contains("LEG")) {
            addExIfExists(exercises, all, "Barbell Back Squat", 4, 8, 70.0);
            addExIfExists(exercises, all, "Romanian Deadlift", 3, 10, 50.0);
            addExIfExists(exercises, all, "Walking Lunges", 3, 12, 16.0);
            addExIfExists(exercises, all, "Plank", 3, 60, 0.0);
        } else {
            addExIfExists(exercises, all, "Barbell Bench Press", 4, 8, 60.0);
            addExIfExists(exercises, all, "Incline Dumbbell Press", 3, 10, 22.0);
            addExIfExists(exercises, all, "Overhead Barbell Press", 3, 8, 35.0);
            addExIfExists(exercises, all, "Dumbbell Lateral Raise", 3, 15, 8.0);
            addExIfExists(exercises, all, "Tricep Rope Pushdown", 3, 12, 20.0);
        }

        workoutDTO.setExercises(exercises);
        return createWorkout(workoutDTO);
    }

    private void addExIfExists(List<WorkoutDTO.WorkoutExerciseDTO> list, List<Exercise> all, String name, int sets, int reps, double weight) {
        all.stream().filter(e -> e.getName().equalsIgnoreCase(name)).findFirst().ifPresent(e -> {
            list.add(WorkoutDTO.WorkoutExerciseDTO.builder()
                    .exerciseId(e.getId())
                    .exerciseName(e.getName())
                    .muscleGroup(e.getMuscleGroup())
                    .sets(sets)
                    .reps(reps)
                    .weightKg(weight)
                    .restSeconds(60)
                    .completed(false)
                    .build());
        });
    }

    private WorkoutDTO mapToDTO(Workout workout) {
        List<WorkoutDTO.WorkoutExerciseDTO> exDTOs = new ArrayList<>();
        if (workout.getExercises() != null) {
            exDTOs = workout.getExercises().stream()
                    .map(we -> WorkoutDTO.WorkoutExerciseDTO.builder()
                            .id(we.getId())
                            .exerciseId(we.getExercise() != null ? we.getExercise().getId() : null)
                            .exerciseName(we.getExercise() != null ? we.getExercise().getName() : "Custom Exercise")
                            .muscleGroup(we.getExercise() != null ? we.getExercise().getMuscleGroup() : MuscleGroup.FULL_BODY)
                            .sets(we.getSets())
                            .reps(we.getReps())
                            .weightKg(we.getWeight())
                            .restSeconds(we.getRestSeconds())
                            .completed(we.isCompleted())
                            .notes(we.getNotes())
                            .orderIndex(we.getOrderIndex())
                            .build())
                    .toList();
        }

        return WorkoutDTO.builder()
                .id(workout.getId())
                .name(workout.getName())
                .type(workout.getType())
                .scheduledDate(workout.getScheduledDate())
                .durationMinutes(workout.getDuration())
                .completed(workout.isCompleted())
                .completedAt(workout.getCompletedAt())
                .notes(workout.getNotes())
                .exercises(exDTOs)
                .build();
    }
}
