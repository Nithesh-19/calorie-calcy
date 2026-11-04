package com.caloriecalcy.service.impl;

import com.caloriecalcy.dto.DietPlanDTO;
import com.caloriecalcy.dto.FoodEntryDTO;
import com.caloriecalcy.entity.*;
import com.caloriecalcy.entity.enums.DietPlanType;
import com.caloriecalcy.entity.enums.DietaryPreference;
import com.caloriecalcy.entity.enums.MealCategory;
import com.caloriecalcy.exception.ResourceNotFoundException;
import com.caloriecalcy.exception.UnauthorizedException;
import com.caloriecalcy.repository.*;
import com.caloriecalcy.service.DietPlanService;
import com.caloriecalcy.service.FoodService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DietPlanServiceImpl implements DietPlanService {

    private final DietPlanRepository dietPlanRepository;
    private final DietPlanMealRepository dietPlanMealRepository;
    private final UserProfileRepository userProfileRepository;
    private final UserRepository userRepository;
    private final FoodService foodService;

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
    public DietPlanDTO generateDietPlan(DietPlanType type, Integer durationDays) {
        User user = getAuthenticatedUser();
        UserProfile profile = userProfileRepository.findByUser(user)
                .orElseGet(() -> UserProfile.builder().user(user).dailyCalorieTarget(2000).build());

        int days = (durationDays != null && durationDays > 0) ? Math.min(durationDays, 30) : 7;
        int calories = profile.getDailyCalorieTarget() != null ? profile.getDailyCalorieTarget() : 2000;
        int protein = profile.getDailyProteinTarget() != null ? profile.getDailyProteinTarget() : 130;
        int carbs = profile.getDailyCarbTarget() != null ? profile.getDailyCarbTarget() : 220;
        int fat = profile.getDailyFatTarget() != null ? profile.getDailyFatTarget() : 65;
        DietaryPreference pref = profile.getDietaryPreference() != null ? profile.getDietaryPreference() : DietaryPreference.NON_VEGETARIAN;

        // Deactivate older active plans
        dietPlanRepository.findByUserAndIsActiveTrue(user).ifPresent(p -> {
            p.setActive(false);
            dietPlanRepository.save(p);
        });

        String planTitle = (type == DietPlanType.STRICT ? "Strict " : "Flexible ") + days + "-Day Nutrition Plan";

        DietPlan plan = DietPlan.builder()
                .user(user)
                .name(planTitle)
                .type(type)
                .startDate(LocalDate.now())
                .endDate(LocalDate.now().plusDays(days))
                .dailyCalorieTarget(calories)
                .dailyProteinTarget(protein)
                .dailyCarbTarget(carbs)
                .dailyFatTarget(fat)
                .isActive(true)
                .build();

        DietPlan savedPlan = dietPlanRepository.save(plan);

        // Generate tailored meals per day
        List<DietPlanMeal> meals = new ArrayList<>();
        for (int day = 1; day <= days; day++) {
            meals.addAll(generateMealsForDay(savedPlan, day, type, pref, calories));
        }

        dietPlanMealRepository.saveAll(meals);
        savedPlan.setMeals(meals);

        return mapToDTO(savedPlan);
    }

    @Override
    @Transactional(readOnly = true)
    public DietPlanDTO getActiveDietPlan() {
        User user = getAuthenticatedUser();
        return dietPlanRepository.findByUserAndIsActiveTrue(user)
                .map(this::mapToDTO)
                .orElse(null);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DietPlanDTO> getAllDietPlans() {
        User user = getAuthenticatedUser();
        return dietPlanRepository.findByUserOrderByCreatedAtDesc(user).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public DietPlanDTO getDietPlanById(Long id) {
        User user = getAuthenticatedUser();
        DietPlan plan = dietPlanRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Diet plan not found with id: " + id));
        return mapToDTO(plan);
    }

    @Override
    @Transactional
    public void deleteDietPlan(Long id) {
        User user = getAuthenticatedUser();
        DietPlan plan = dietPlanRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Diet plan not found with id: " + id));
        dietPlanRepository.delete(plan);
    }

    @Override
    @Transactional
    public FoodEntryDTO addDietMealToFoodTracker(Long mealId) {
        DietPlanMeal meal = dietPlanMealRepository.findById(mealId)
                .orElseThrow(() -> new ResourceNotFoundException("Diet meal not found"));

        FoodEntryDTO entryDTO = FoodEntryDTO.builder()
                .foodName(meal.getFoodName())
                .quantity(meal.getQuantity())
                .unit(meal.getUnit())
                .calories(meal.getCalories())
                .protein(meal.getProtein())
                .carbs(meal.getCarbs())
                .fat(meal.getFat())
                .mealCategory(meal.getMealCategory())
                .date(LocalDate.now())
                .time(LocalTime.now())
                .manualEntry(false)
                .build();

        return foodService.addEntry(entryDTO);
    }

    private List<DietPlanMeal> generateMealsForDay(DietPlan plan, int day, DietPlanType type, DietaryPreference pref, int totalCal) {
        List<DietPlanMeal> list = new ArrayList<>();
        boolean isVeg = (pref == DietaryPreference.VEGETARIAN || pref == DietaryPreference.VEGAN);
        boolean isEggOk = (pref == DietaryPreference.EGGETARIAN || !isVeg);

        // Breakfast (~25% calories)
        String bFood = isEggOk ? "Boiled Eggs (3) + 2 Whole Wheat Toast + Black Coffee" : "Sprouted Moong Salad + 2 Idli with Sambhar";
        double bCal = Math.round(totalCal * 0.25);
        list.add(DietPlanMeal.builder()
                .dietPlan(plan)
                .dayNumber(day)
                .mealCategory(MealCategory.BREAKFAST)
                .foodName(bFood)
                .quantity(1.0)
                .unit("Serving")
                .calories(bCal)
                .protein(isEggOk ? 22.0 : 16.0)
                .carbs(isEggOk ? 30.0 : 45.0)
                .fat(isEggOk ? 15.0 : 5.0)
                .instructions(type == DietPlanType.STRICT ? "Consume at 8:00 AM with 500ml water." : "Eat within 2 hours of waking.")
                .alternatives("Oatmeal with whey & sliced banana, OR 2 Plain Dosas with mint chutney.")
                .build());

        // Morning Snack (~10% calories)
        double msCal = Math.round(totalCal * 0.10);
        list.add(DietPlanMeal.builder()
                .dietPlan(plan)
                .dayNumber(day)
                .mealCategory(MealCategory.MORNING_SNACK)
                .foodName("Greek Yogurt / Fresh Curd (150g) + 10 Almonds")
                .quantity(1.0)
                .unit("Serving")
                .calories(msCal)
                .protein(12.0)
                .carbs(8.0)
                .fat(7.0)
                .instructions("Consume around 11:00 AM.")
                .alternatives("1 medium Apple or Tender Coconut Water with pulp.")
                .build());

        // Lunch (~35% calories)
        double lCal = Math.round(totalCal * 0.35);
        String lFood = isVeg ? "2 Whole Wheat Rotis + 150g Paneer Palak + 1 katori Yellow Dal + Cucumber Salad"
                : "Grilled Chicken Breast / Curry (180g) + 1 cup Brown Rice + Fresh Green Salad";
        list.add(DietPlanMeal.builder()
                .dietPlan(plan)
                .dayNumber(day)
                .mealCategory(MealCategory.LUNCH)
                .foodName(lFood)
                .quantity(1.0)
                .unit("Serving")
                .calories(lCal)
                .protein(isVeg ? 28.0 : 38.0)
                .carbs(isVeg ? 55.0 : 45.0)
                .fat(isVeg ? 18.0 : 10.0)
                .instructions(type == DietPlanType.STRICT ? "Eat at 1:30 PM. Weigh portions precisely." : "Flexible timing between 1:00 PM and 2:30 PM.")
                .alternatives("Chole / Rajma with brown rice and dahi.")
                .build());

        // Evening Snack (~10% calories)
        double esCal = Math.round(totalCal * 0.10);
        list.add(DietPlanMeal.builder()
                .dietPlan(plan)
                .dayNumber(day)
                .mealCategory(MealCategory.EVENING_SNACK)
                .foodName("Roasted Makhana (Fox nuts) (30g) + Green Tea")
                .quantity(1.0)
                .unit("Serving")
                .calories(esCal)
                .protein(5.0)
                .carbs(20.0)
                .fat(2.0)
                .instructions("Consume at 5:00 PM before your workout.")
                .alternatives("1 scoop Whey protein in water, OR 1 boiled egg white.")
                .build());

        // Dinner (~20% calories)
        double dCal = Math.round(totalCal * 0.20);
        String dFood = isVeg ? "Moong Dal Khichdi (1 bowl) + 1 cup Curd + Steamed Veggies"
                : "2 Rotis + Fish Curry / Egg Curry + Steamed Broccoli";
        list.add(DietPlanMeal.builder()
                .dietPlan(plan)
                .dayNumber(day)
                .mealCategory(MealCategory.DINNER)
                .foodName(dFood)
                .quantity(1.0)
                .unit("Serving")
                .calories(dCal)
                .protein(isVeg ? 18.0 : 30.0)
                .carbs(isVeg ? 45.0 : 30.0)
                .fat(isVeg ? 8.0 : 9.0)
                .instructions(type == DietPlanType.STRICT ? "Finish by 8:30 PM, at least 2 hours before bed." : "Light, easy to digest dinner.")
                .alternatives("Tofu stir-fry with mixed vegetables and quinoa.")
                .build());

        return list;
    }

    private DietPlanDTO mapToDTO(DietPlan plan) {
        List<DietPlanDTO.DietPlanMealDTO> mealDTOs = new ArrayList<>();
        if (plan.getMeals() != null) {
            mealDTOs = plan.getMeals().stream()
                    .map(m -> DietPlanDTO.DietPlanMealDTO.builder()
                            .id(m.getId())
                            .dayNumber(m.getDayNumber())
                            .mealCategory(m.getMealCategory())
                            .foodName(m.getFoodName())
                            .quantity(m.getQuantity())
                            .unit(m.getUnit())
                            .calories(m.getCalories())
                            .protein(m.getProtein())
                            .carbs(m.getCarbs())
                            .fat(m.getFat())
                            .instructions(m.getInstructions())
                            .alternatives(m.getAlternatives())
                            .build())
                    .toList();
        }

        return DietPlanDTO.builder()
                .id(plan.getId())
                .name(plan.getName())
                .type(plan.getType())
                .startDate(plan.getStartDate())
                .endDate(plan.getEndDate())
                .dailyCalorieTarget(plan.getDailyCalorieTarget())
                .dailyProteinTarget(plan.getDailyProteinTarget())
                .dailyCarbTarget(plan.getDailyCarbTarget())
                .dailyFatTarget(plan.getDailyFatTarget())
                .active(plan.isActive())
                .meals(mealDTOs)
                .build();
    }
}
