package com.caloriecalcy;

import com.caloriecalcy.dto.DietPlanDTO;
import com.caloriecalcy.dto.FoodEntryDTO;
import com.caloriecalcy.entity.*;
import com.caloriecalcy.entity.enums.DietPlanType;
import com.caloriecalcy.entity.enums.DietaryPreference;
import com.caloriecalcy.entity.enums.MealCategory;
import com.caloriecalcy.repository.*;
import com.caloriecalcy.service.FoodService;
import com.caloriecalcy.service.impl.DietPlanServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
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
@MockitoSettings(strictness = Strictness.LENIENT)
class DietPlanServiceTest {

    @Mock
    private DietPlanRepository dietPlanRepository;

    @Mock
    private DietPlanMealRepository dietPlanMealRepository;

    @Mock
    private UserProfileRepository userProfileRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private FoodService foodService;

    @InjectMocks
    private DietPlanServiceImpl dietPlanService;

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
                .dailyCalorieTarget(2200)
                .dailyProteinTarget(140)
                .dailyCarbTarget(230)
                .dailyFatTarget(75)
                .dietaryPreference(DietaryPreference.NON_VEGETARIAN)
                .build();

        Authentication auth = mock(Authentication.class);
        when(auth.isAuthenticated()).thenReturn(true);
        when(auth.getName()).thenReturn("athlete@example.com");

        SecurityContext securityContext = mock(SecurityContext.class);
        when(securityContext.getAuthentication()).thenReturn(auth);
        SecurityContextHolder.setContext(securityContext);
    }

    @Test
    @DisplayName("Should generate a 7-day strict diet plan with calibrated meals")
    void testGenerateStrictDietPlan() {
        when(userRepository.findByEmail("athlete@example.com")).thenReturn(Optional.of(sampleUser));
        when(userProfileRepository.findByUser(sampleUser)).thenReturn(Optional.of(sampleProfile));
        when(dietPlanRepository.findByUserAndIsActiveTrue(sampleUser)).thenReturn(Optional.empty());

        DietPlan savedPlan = DietPlan.builder()
                .id(10L)
                .user(sampleUser)
                .name("Strict 7-Day Nutrition Plan")
                .type(DietPlanType.STRICT)
                .dailyCalorieTarget(2200)
                .dailyProteinTarget(140)
                .dailyCarbTarget(230)
                .dailyFatTarget(75)
                .isActive(true)
                .meals(new ArrayList<>())
                .build();

        when(dietPlanRepository.save(any(DietPlan.class))).thenReturn(savedPlan);

        DietPlanDTO dto = dietPlanService.generateDietPlan(DietPlanType.STRICT, 7);

        assertNotNull(dto);
        assertEquals("Strict 7-Day Nutrition Plan", dto.getName());
        assertEquals(DietPlanType.STRICT, dto.getType());
        verify(dietPlanMealRepository).saveAll(anyList());
    }

    @Test
    @DisplayName("Should track diet plan meal directly to food tracker with 1-click")
    void testTrackDietMealToFoodTracker() {
        DietPlanMeal meal = DietPlanMeal.builder()
                .id(99L)
                .foodName("Yellow Dal + 2 Whole Wheat Rotis + Curd")
                .quantity(1.0)
                .unit("Serving")
                .calories(480.0)
                .protein(18.0)
                .carbs(65.0)
                .fat(12.0)
                .mealCategory(MealCategory.LUNCH)
                .build();

        when(dietPlanMealRepository.findById(99L)).thenReturn(Optional.of(meal));

        FoodEntryDTO tracked = FoodEntryDTO.builder()
                .id(200L)
                .foodName(meal.getFoodName())
                .calories(meal.getCalories())
                .mealCategory(meal.getMealCategory())
                .build();

        when(foodService.addEntry(any(FoodEntryDTO.class))).thenReturn(tracked);

        FoodEntryDTO result = dietPlanService.addDietMealToFoodTracker(99L);

        assertNotNull(result);
        assertEquals(meal.getFoodName(), result.getFoodName());
        verify(foodService).addEntry(any(FoodEntryDTO.class));
    }
}
