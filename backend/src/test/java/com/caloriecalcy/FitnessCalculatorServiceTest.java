package com.caloriecalcy;

import com.caloriecalcy.entity.enums.ActivityLevel;
import com.caloriecalcy.entity.enums.FitnessGoal;
import com.caloriecalcy.entity.enums.Gender;
import com.caloriecalcy.service.FitnessCalculatorService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class FitnessCalculatorServiceTest {

    private FitnessCalculatorService calculatorService;

    @BeforeEach
    void setUp() {
        calculatorService = new FitnessCalculatorService();
    }

    @Test
    @DisplayName("Should accurately calculate Body Mass Index (BMI)")
    void testCalculateBMI() {
        // 70kg, 175cm -> BMI = 70 / (1.75^2) = 22.86 -> 22.9
        double bmi = calculatorService.calculateBMI(70.0, 175.0);
        assertEquals(22.9, bmi, 0.1);
        assertEquals("Normal weight", calculatorService.getBMICategory(bmi));
    }

    @Test
    @DisplayName("Should calculate BMR using Mifflin-St Jeor formula for Men and Women")
    void testCalculateBMR() {
        // Male: 75kg, 180cm, 25 years -> (10*75) + (6.25*180) - (5*25) + 5 = 750 + 1125 - 125 + 5 = 1755
        double bmrMale = calculatorService.calculateBMR(75.0, 180.0, 25, Gender.MALE);
        assertEquals(1755.0, bmrMale, 1.0);

        // Female: 60kg, 165cm, 28 years -> (10*60) + (6.25*165) - (5*28) - 161 = 600 + 1031.25 - 140 - 161 = 1330.25 -> 1330
        double bmrFemale = calculatorService.calculateBMR(60.0, 165.0, 28, Gender.FEMALE);
        assertEquals(1330.0, bmrFemale, 1.0);
    }

    @Test
    @DisplayName("Should calculate TDEE based on physical activity multipliers")
    void testCalculateTDEE() {
        double bmr = 1700.0;
        // Moderately Active multiplier is 1.55
        double tdee = calculatorService.calculateTDEE(bmr, ActivityLevel.MODERATELY_ACTIVE);
        assertEquals(2635.0, tdee, 1.0);
    }

    @Test
    @DisplayName("Should adjust target calories according to goal")
    void testCalculateDailyCalorieTarget() {
        double tdee = 2500.0;

        // Fat Loss -> 500 kcal deficit
        int fatLossCal = calculatorService.calculateDailyCalorieTarget(tdee, FitnessGoal.FAT_LOSS);
        assertEquals(2000, fatLossCal);

        // Muscle Building -> 350 kcal surplus
        int muscleCal = calculatorService.calculateDailyCalorieTarget(tdee, FitnessGoal.MUSCLE_BUILDING);
        assertEquals(2850, muscleCal);

        // Maintenance -> equal to TDEE
        int maintainCal = calculatorService.calculateDailyCalorieTarget(tdee, FitnessGoal.WEIGHT_MAINTENANCE);
        assertEquals(2500, maintainCal);
    }

    @Test
    @DisplayName("Should calculate macro targets with adequate protein distribution")
    void testCalculateMacros() {
        int calorieTarget = 2000;
        double weightKg = 70.0;

        FitnessCalculatorService.MacroTargets macros = calculatorService.calculateMacros(
                calorieTarget, weightKg, FitnessGoal.FAT_LOSS
        );

        // Fat loss protein = 70 * 2.2 = 154g
        assertEquals(154, macros.proteinGrams());
        assertTrue(macros.carbGrams() > 0);
        assertTrue(macros.fatGrams() > 0);

        // Total calories from macros should equal approximately target
        int totalFromMacros = (macros.proteinGrams() * 4) + (macros.carbGrams() * 4) + (macros.fatGrams() * 9);
        assertEquals(calorieTarget, totalFromMacros, 15);
    }

    @Test
    @DisplayName("Should calculate MET energy expenditure correctly")
    void testCalculateCaloriesBurned() {
        // MET = 7.0 (Jogging), 70kg, 30 minutes (0.5 hours) -> 0.5 * 7.0 * 70 = 245 kcal
        double burned = calculatorService.calculateCaloriesBurned(7.0, 70.0, 30);
        assertEquals(245.0, burned, 1.0);
    }
}
