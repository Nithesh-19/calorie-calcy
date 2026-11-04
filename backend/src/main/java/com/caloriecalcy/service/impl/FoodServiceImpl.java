package com.caloriecalcy.service.impl;

import com.caloriecalcy.dto.FoodEntryDTO;
import com.caloriecalcy.entity.FoodEntry;
import com.caloriecalcy.entity.User;
import com.caloriecalcy.exception.ResourceNotFoundException;
import com.caloriecalcy.exception.UnauthorizedException;
import com.caloriecalcy.repository.FoodEntryRepository;
import com.caloriecalcy.repository.UserRepository;
import com.caloriecalcy.service.FoodService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class FoodServiceImpl implements FoodService {

    private final FoodEntryRepository foodEntryRepository;
    private final UserRepository userRepository;

    // Comprehensive standard & Indian foods database with macros per 100g or per piece
    private static final List<Map<String, Object>> FOOD_DATABASE = new ArrayList<>();

    static {
        addFood("Oatmeal", "1 cup cooked (240g)", 150.0, 5.0, 27.0, 2.5, 4.0, "Breakfast");
        addFood("Egg Whole Boiled", "1 large (50g)", 78.0, 6.3, 0.6, 5.3, 0.0, "Breakfast");
        addFood("Egg White", "1 large (33g)", 17.0, 3.6, 0.2, 0.1, 0.0, "Breakfast");
        addFood("Chicken Breast Grilled", "100g", 165.0, 31.0, 0.0, 3.6, 0.0, "Lunch/Dinner");
        addFood("White Rice Cooked", "1 cup (158g)", 205.0, 4.2, 44.5, 0.4, 0.6, "Lunch/Dinner");
        addFood("Brown Rice Cooked", "1 cup (195g)", 218.0, 4.5, 45.8, 1.6, 3.5, "Lunch/Dinner");
        addFood("Salmon Baked", "100g", 206.0, 22.0, 0.0, 12.0, 0.0, "Lunch/Dinner");
        addFood("Greek Yogurt 0%", "1 cup (200g)", 130.0, 22.0, 8.0, 0.0, 0.0, "Snack");
        addFood("Banana", "1 medium (118g)", 105.0, 1.3, 27.0, 0.3, 3.1, "Fruit/Snack");
        addFood("Apple", "1 medium (182g)", 95.0, 0.5, 25.0, 0.3, 4.4, "Fruit/Snack");
        addFood("Whey Protein Scoop", "1 scoop (30g)", 120.0, 24.0, 2.0, 1.5, 0.0, "Supplement");
        addFood("Almonds Raw", "1 oz (28g)", 164.0, 6.0, 6.1, 14.2, 3.5, "Snack");
        addFood("Peanut Butter", "2 tbsp (32g)", 188.0, 8.0, 7.0, 16.0, 2.0, "Spread");

        // Indian Foods
        addFood("Roti / Chapati (Whole Wheat)", "1 piece (40g)", 110.0, 3.5, 20.0, 1.5, 2.5, "Indian Bread");
        addFood("Paratha Plain", "1 piece (60g)", 210.0, 4.0, 26.0, 10.0, 2.0, "Indian Bread");
        addFood("Aloo Paratha", "1 piece (100g)", 290.0, 6.0, 38.0, 12.0, 3.5, "Indian Bread");
        addFood("Idli (Steamed)", "1 piece (40g)", 58.0, 2.0, 12.0, 0.2, 1.0, "Indian Breakfast");
        addFood("Plain Dosa", "1 medium (80g)", 133.0, 3.0, 22.0, 3.7, 1.5, "Indian Breakfast");
        addFood("Masala Dosa", "1 medium (150g)", 250.0, 5.0, 35.0, 9.0, 3.0, "Indian Breakfast");
        addFood("Sambhar", "1 small bowl (150g)", 115.0, 4.0, 16.0, 3.5, 4.0, "Indian Curry");
        addFood("Yellow Dal Tadka", "1 katori (150g)", 160.0, 9.0, 21.0, 4.0, 5.0, "Indian Dal");
        addFood("Dal Makhani", "1 katori (150g)", 260.0, 8.5, 22.0, 15.0, 6.0, "Indian Dal");
        addFood("Chana Masala / Chole", "1 katori (150g)", 220.0, 9.5, 30.0, 6.5, 7.0, "Indian Curry");
        addFood("Rajma Masala (Kidney Beans)", "1 katori (150g)", 210.0, 10.0, 29.0, 5.0, 8.0, "Indian Curry");
        addFood("Paneer Raw", "100g", 265.0, 18.0, 3.0, 20.0, 0.0, "Indian Dairy");
        addFood("Paneer Butter Masala", "1 katori (150g)", 340.0, 12.0, 14.0, 26.0, 2.0, "Indian Curry");
        addFood("Palak Paneer", "1 katori (150g)", 230.0, 11.0, 9.0, 16.0, 4.0, "Indian Curry");
        addFood("Indian Chicken Curry", "1 katori (150g)", 245.0, 26.0, 6.0, 12.0, 1.5, "Indian Non-Veg");
        addFood("Chicken Biryani", "1 plate (300g)", 480.0, 28.0, 55.0, 15.0, 3.5, "Indian Rice");
        addFood("Curd / Dahi (Whole Milk)", "1 cup (150g)", 100.0, 5.0, 6.0, 6.0, 0.0, "Indian Dairy");
        addFood("Moong Dal Khichdi", "1 bowl (200g)", 220.0, 8.0, 36.0, 4.5, 4.5, "Indian Comfort");
        addFood("Sprouted Moong Salad", "1 bowl (150g)", 135.0, 9.5, 23.0, 1.0, 6.0, "Indian Salad");
    }

    private static void addFood(String name, String unit, double cal, double p, double c, double f, double fib, String category) {
        Map<String, Object> food = new HashMap<>();
        food.put("foodName", name);
        food.put("unit", unit);
        food.put("calories", cal);
        food.put("protein", p);
        food.put("carbs", c);
        food.put("fat", f);
        food.put("fiber", fib);
        food.put("category", category);
        FOOD_DATABASE.add(food);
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
    public List<FoodEntryDTO> getEntriesForDate(LocalDate date) {
        User user = getAuthenticatedUser();
        return foodEntryRepository.findByUserAndDateOrderByTimeAsc(user, date).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    @Transactional
    public FoodEntryDTO addEntry(FoodEntryDTO dto) {
        User user = getAuthenticatedUser();

        FoodEntry entry = FoodEntry.builder()
                .user(user)
                .foodName(dto.getFoodName().trim())
                .quantity(dto.getQuantity())
                .unit(dto.getUnit())
                .calories(dto.getCalories())
                .protein(dto.getProtein() != null ? dto.getProtein() : 0.0)
                .carbs(dto.getCarbs() != null ? dto.getCarbs() : 0.0)
                .fat(dto.getFat() != null ? dto.getFat() : 0.0)
                .fiber(dto.getFiber() != null ? dto.getFiber() : 0.0)
                .mealCategory(dto.getMealCategory())
                .date(dto.getDate() != null ? dto.getDate() : LocalDate.now())
                .time(dto.getTime() != null ? dto.getTime() : LocalTime.now())
                .isManualEntry(dto.isManualEntry())
                .isFavorite(dto.isFavorite())
                .build();

        FoodEntry saved = foodEntryRepository.save(entry);
        return mapToDTO(saved);
    }

    @Override
    @Transactional
    public FoodEntryDTO updateEntry(Long id, FoodEntryDTO dto) {
        User user = getAuthenticatedUser();
        FoodEntry entry = foodEntryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Food entry not found with id: " + id));

        if (!entry.getUser().getId().equals(user.getId())) {
            throw new UnauthorizedException("You are not authorized to update this entry");
        }

        entry.setFoodName(dto.getFoodName().trim());
        entry.setQuantity(dto.getQuantity());
        entry.setUnit(dto.getUnit());
        entry.setCalories(dto.getCalories());
        entry.setProtein(dto.getProtein());
        entry.setCarbs(dto.getCarbs());
        entry.setFat(dto.getFat());
        entry.setFiber(dto.getFiber());
        entry.setMealCategory(dto.getMealCategory());
        entry.setDate(dto.getDate());
        if (dto.getTime() != null) entry.setTime(dto.getTime());

        FoodEntry updated = foodEntryRepository.save(entry);
        return mapToDTO(updated);
    }

    @Override
    @Transactional
    public void deleteEntry(Long id) {
        User user = getAuthenticatedUser();
        FoodEntry entry = foodEntryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Food entry not found with id: " + id));

        if (!entry.getUser().getId().equals(user.getId())) {
            throw new UnauthorizedException("You are not authorized to delete this entry");
        }

        foodEntryRepository.delete(entry);
    }

    @Override
    @Transactional
    public FoodEntryDTO toggleFavorite(Long id) {
        User user = getAuthenticatedUser();
        FoodEntry entry = foodEntryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Food entry not found with id: " + id));

        if (!entry.getUser().getId().equals(user.getId())) {
            throw new UnauthorizedException("Unauthorized");
        }

        entry.setFavorite(!entry.isFavorite());
        return mapToDTO(foodEntryRepository.save(entry));
    }

    @Override
    @Transactional(readOnly = true)
    public List<FoodEntryDTO> getFavorites() {
        User user = getAuthenticatedUser();
        return foodEntryRepository.findByUserAndIsFavoriteTrue(user).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    public List<Map<String, Object>> searchFoods(String query) {
        if (query == null || query.trim().isEmpty()) {
            return FOOD_DATABASE.subList(0, Math.min(10, FOOD_DATABASE.size()));
        }
        String q = query.toLowerCase().trim();
        return FOOD_DATABASE.stream()
                .filter(food -> ((String) food.get("foodName")).toLowerCase().contains(q) ||
                                ((String) food.get("category")).toLowerCase().contains(q))
                .toList();
    }

    private FoodEntryDTO mapToDTO(FoodEntry entry) {
        return FoodEntryDTO.builder()
                .id(entry.getId())
                .foodName(entry.getFoodName())
                .quantity(entry.getQuantity())
                .unit(entry.getUnit())
                .calories(entry.getCalories())
                .protein(entry.getProtein())
                .carbs(entry.getCarbs())
                .fat(entry.getFat())
                .fiber(entry.getFiber())
                .mealCategory(entry.getMealCategory())
                .date(entry.getDate())
                .time(entry.getTime())
                .manualEntry(entry.isManualEntry())
                .favorite(entry.isFavorite())
                .build();
    }
}
