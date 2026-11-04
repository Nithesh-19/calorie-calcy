package com.caloriecalcy.service;

import com.caloriecalcy.entity.enums.ActivityLevel;
import com.caloriecalcy.entity.enums.FitnessGoal;
import com.caloriecalcy.entity.enums.Gender;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.Period;

@Service
public class FitnessCalculatorService {

    /**
     * Body Mass Index (BMI) = Weight (kg) / (Height (m))^2
     */
    public double calculateBMI(double weightKg, double heightCm) {
        if (heightCm <= 0 || weightKg <= 0) return 0.0;
        double heightM = heightCm / 100.0;
        double bmi = weightKg / (heightM * heightM);
        return Math.round(bmi * 10.0) / 10.0;
    }

    public String getBMICategory(double bmi) {
        if (bmi < 18.5) return "Underweight";
        if (bmi < 24.9) return "Normal weight";
        if (bmi < 29.9) return "Overweight";
        return "Obese";
    }

    /**
     * Basal Metabolic Rate (BMR) using Mifflin-St Jeor Equation:
     * Men: BMR = (10 × weight in kg) + (6.25 × height in cm) - (5 × age) + 5
     * Women: BMR = (10 × weight in kg) + (6.25 × height in cm) - (5 × age) - 161
     */
    public double calculateBMR(double weightKg, double heightCm, int age, Gender gender) {
        double bmr = (10.0 * weightKg) + (6.25 * heightCm) - (5.0 * age);
        if (gender == Gender.FEMALE) {
            bmr -= 161.0;
        } else {
            bmr += 5.0;
        }
        return Math.max(800.0, Math.round(bmr));
    }

    /**
     * Total Daily Energy Expenditure (TDEE) = BMR × Activity Multiplier
     */
    public double calculateTDEE(double bmr, ActivityLevel activityLevel) {
        double multiplier = switch (activityLevel != null ? activityLevel : ActivityLevel.SEDENTARY) {
            case SEDENTARY -> 1.2;
            case LIGHTLY_ACTIVE -> 1.375;
            case MODERATELY_ACTIVE -> 1.55;
            case VERY_ACTIVE -> 1.725;
            case EXTRA_ACTIVE -> 1.9;
        };
        return Math.round(bmr * multiplier);
    }

    /**
     * Target Calories adjusted by Fitness Goal
     */
    public int calculateDailyCalorieTarget(double tdee, FitnessGoal goal) {
        double target = switch (goal != null ? goal : FitnessGoal.GENERAL_FITNESS) {
            case FAT_LOSS -> tdee - 500; // ~0.5kg/week healthy deficit
            case MUSCLE_BUILDING -> tdee + 350; // lean surplus
            case STRENGTH -> tdee + 250;
            case ENDURANCE -> tdee + 200;
            case WEIGHT_MAINTENANCE, GENERAL_FITNESS -> tdee;
        };
        return (int) Math.max(1200, Math.round(target)); // safe floor
    }

    /**
     * Macronutrient targets calculation:
     * Protein: 1.6 - 2.2 g/kg depending on goal
     * Fat: 20-25% of total calories (9 kcal/g)
     * Carbs: Remaining calories (4 kcal/g)
     */
    public MacroTargets calculateMacros(int calorieTarget, double weightKg, FitnessGoal goal) {
        double proteinMultiplier = switch (goal != null ? goal : FitnessGoal.GENERAL_FITNESS) {
            case MUSCLE_BUILDING, STRENGTH -> 2.0;
            case FAT_LOSS -> 2.2; // preserve lean mass
            case ENDURANCE -> 1.6;
            case WEIGHT_MAINTENANCE, GENERAL_FITNESS -> 1.8;
        };

        int proteinGrams = (int) Math.round(weightKg * proteinMultiplier);
        int proteinCalories = proteinGrams * 4;

        // Fat is approx 25% of total calories
        int fatCalories = (int) Math.round(calorieTarget * 0.25);
        int fatGrams = Math.max(30, (int) Math.round(fatCalories / 9.0));

        // Remaining calories for Carbs
        int remainingCalories = calorieTarget - proteinCalories - (fatGrams * 9);
        int carbGrams = Math.max(50, (int) Math.round(remainingCalories / 4.0));

        return new MacroTargets(proteinGrams, carbGrams, fatGrams);
    }

    /**
     * MET based energy expenditure:
     * Calories Burned = Duration (hours) × MET × Weight (kg)
     */
    public double calculateCaloriesBurned(double met, double weightKg, int durationMinutes) {
        double hours = durationMinutes / 60.0;
        return Math.round(hours * met * weightKg * 10.0) / 10.0;
    }

    public int calculateAge(LocalDate dob) {
        if (dob == null) return 25; // default reasonable age
        return Period.between(dob, LocalDate.now()).getYears();
    }

    public record MacroTargets(int proteinGrams, int carbGrams, int fatGrams) {}
}
