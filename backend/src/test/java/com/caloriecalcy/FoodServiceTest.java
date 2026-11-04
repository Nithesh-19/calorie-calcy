package com.caloriecalcy;

import com.caloriecalcy.dto.FoodEntryDTO;
import com.caloriecalcy.entity.FoodEntry;
import com.caloriecalcy.entity.User;
import com.caloriecalcy.entity.enums.MealCategory;
import com.caloriecalcy.repository.FoodEntryRepository;
import com.caloriecalcy.repository.UserRepository;
import com.caloriecalcy.service.impl.FoodServiceImpl;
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
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class FoodServiceTest {

    @Mock
    private FoodEntryRepository foodEntryRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private FoodServiceImpl foodService;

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
    @DisplayName("Should successfully add a new food entry with calculated calories")
    void testAddFoodEntry() {
        when(userRepository.findByEmail("athlete@example.com")).thenReturn(Optional.of(sampleUser));

        FoodEntryDTO req = FoodEntryDTO.builder()
                .foodName("Paneer Raw")
                .quantity(1.5)
                .unit("100g")
                .calories(397.5)
                .protein(27.0)
                .carbs(4.5)
                .fat(30.0)
                .mealCategory(MealCategory.LUNCH)
                .date(LocalDate.now())
                .build();

        FoodEntry saved = FoodEntry.builder()
                .id(100L)
                .user(sampleUser)
                .foodName(req.getFoodName())
                .quantity(req.getQuantity())
                .unit(req.getUnit())
                .calories(req.getCalories())
                .protein(req.getProtein())
                .carbs(req.getCarbs())
                .fat(req.getFat())
                .mealCategory(req.getMealCategory())
                .date(req.getDate())
                .build();

        when(foodEntryRepository.save(any(FoodEntry.class))).thenReturn(saved);

        FoodEntryDTO result = foodService.addEntry(req);

        assertNotNull(result);
        assertEquals("Paneer Raw", result.getFoodName());
        assertEquals(397.5, result.getCalories());
        verify(foodEntryRepository).save(any(FoodEntry.class));
    }

    @Test
    @DisplayName("Should search database and return matched foods including Indian staples")
    void testSearchFoods() {
        List<Map<String, Object>> results = foodService.searchFoods("Roti");

        assertNotNull(results);
        assertFalse(results.isEmpty());
        assertTrue(results.stream().anyMatch(f -> f.get("foodName").toString().contains("Roti")));
    }

    @Test
    @DisplayName("Should delete food entry if owned by authenticated user")
    void testDeleteFoodEntry() {
        when(userRepository.findByEmail("athlete@example.com")).thenReturn(Optional.of(sampleUser));

        FoodEntry entry = FoodEntry.builder()
                .id(50L)
                .user(sampleUser)
                .foodName("Egg Whole Boiled")
                .build();

        when(foodEntryRepository.findById(50L)).thenReturn(Optional.of(entry));

        foodService.deleteEntry(50L);

        verify(foodEntryRepository).delete(entry);
    }
}
