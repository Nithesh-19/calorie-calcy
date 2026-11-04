// API
export const API_URL = '/api'

// Colors
export const COLORS = {
  primary: '#E53935',
  primaryDark: '#c62828',
  primaryLight: '#f87171',
  dark: '#101010',
  charcoal: '#292929',
  light: '#F4F4F4',
  white: '#FFFFFF',
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#f44336',
  info: '#2196F3',
}

// Chart colors
export const CHART_COLORS = ['#E53935', '#FF9800', '#4CAF50', '#2196F3', '#9C27B0', '#00BCD4']

// Fitness goals
export const FITNESS_GOALS = [
  { value: 'lose_weight', label: 'Lose Weight', icon: '🔥' },
  { value: 'gain_muscle', label: 'Gain Muscle', icon: '💪' },
  { value: 'maintain', label: 'Maintain Weight', icon: '⚖️' },
  { value: 'improve_fitness', label: 'Improve Fitness', icon: '🏃' },
  { value: 'eat_healthier', label: 'Eat Healthier', icon: '🥗' },
  { value: 'gain_weight', label: 'Gain Weight', icon: '📈' },
]

// Activity levels
export const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: 'Sedentary', description: 'Little or no exercise', multiplier: 1.2 },
  { value: 'lightly_active', label: 'Lightly Active', description: 'Light exercise 1-3 days/week', multiplier: 1.375 },
  { value: 'moderately_active', label: 'Moderately Active', description: 'Moderate exercise 3-5 days/week', multiplier: 1.55 },
  { value: 'very_active', label: 'Very Active', description: 'Hard exercise 6-7 days/week', multiplier: 1.725 },
  { value: 'extra_active', label: 'Extra Active', description: 'Very hard exercise, physical job', multiplier: 1.9 },
]

// Dietary preferences
export const DIETARY_PREFERENCES = [
  { value: 'none', label: 'No Preference' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'keto', label: 'Keto' },
  { value: 'paleo', label: 'Paleo' },
  { value: 'mediterranean', label: 'Mediterranean' },
  { value: 'intermittent_fasting', label: 'Intermittent Fasting' },
  { value: 'low_carb', label: 'Low Carb' },
  { value: 'high_protein', label: 'High Protein' },
]

// MET values for activities
export const MET_VALUES = {
  walking_slow: 2.0,
  walking_moderate: 3.5,
  walking_brisk: 4.3,
  running_slow: 6.0,
  running_moderate: 8.3,
  running_fast: 11.0,
  cycling_leisure: 4.0,
  cycling_moderate: 6.8,
  cycling_vigorous: 10.0,
  swimming_leisure: 6.0,
  swimming_moderate: 8.0,
  yoga: 3.0,
  weight_training: 6.0,
  hiit: 8.0,
  dancing: 5.5,
  hiking: 6.0,
  jump_rope: 12.3,
  rowing: 7.0,
  elliptical: 5.0,
  stair_climbing: 9.0,
}

// Macro targets (percentage)
export const DEFAULT_MACRO_SPLIT = {
  protein: 30,
  carbs: 40,
  fat: 30,
}

// Water intake goal (ml)
export const DEFAULT_WATER_GOAL = 2500

// Sleep goal (hours)
export const DEFAULT_SLEEP_GOAL = 8

// Steps goal
export const DEFAULT_STEPS_GOAL = 10000

// Meal types
export const MEAL_TYPES = [
  { value: 'breakfast', label: 'Breakfast', icon: '🌅', time: '7:00 AM' },
  { value: 'morning_snack', label: 'Morning Snack', icon: '🍎', time: '10:00 AM' },
  { value: 'lunch', label: 'Lunch', icon: '🍽️', time: '12:30 PM' },
  { value: 'afternoon_snack', label: 'Afternoon Snack', icon: '🥤', time: '3:30 PM' },
  { value: 'dinner', label: 'Dinner', icon: '🌙', time: '7:00 PM' },
  { value: 'evening_snack', label: 'Evening Snack', icon: '🍿', time: '9:00 PM' },
]
