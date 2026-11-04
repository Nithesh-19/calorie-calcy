/**
 * Format a date to a readable string
 */
export function formatDate(date, format = 'medium') {
  const d = new Date(date)
  const options = {
    short: { month: 'short', day: 'numeric' },
    medium: { month: 'short', day: 'numeric', year: 'numeric' },
    long: { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' },
    time: { hour: '2-digit', minute: '2-digit' },
    full: { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' },
  }
  return d.toLocaleDateString('en-US', options[format] || options.medium)
}

/**
 * Format number with commas
 */
export function formatNumber(num, decimals = 0) {
  if (num === null || num === undefined) return '0'
  return Number(num).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

/**
 * Calculate BMI
 */
export function calculateBMI(weightKg, heightCm) {
  if (!weightKg || !heightCm) return 0
  const heightM = heightCm / 100
  return weightKg / (heightM * heightM)
}

/**
 * Get BMI category
 */
export function getBMICategory(bmi) {
  if (bmi < 18.5) return { label: 'Underweight', color: '#2196F3' }
  if (bmi < 25) return { label: 'Normal', color: '#4CAF50' }
  if (bmi < 30) return { label: 'Overweight', color: '#FF9800' }
  return { label: 'Obese', color: '#f44336' }
}

/**
 * Calculate BMR (Basal Metabolic Rate) using Mifflin-St Jeor equation
 */
export function calculateBMR(weightKg, heightCm, age, gender) {
  if (!weightKg || !heightCm || !age) return 0
  if (gender === 'male') {
    return 10 * weightKg + 6.25 * heightCm - 5 * age + 5
  }
  return 10 * weightKg + 6.25 * heightCm - 5 * age - 161
}

/**
 * Calculate TDEE (Total Daily Energy Expenditure)
 */
export function calculateTDEE(bmr, activityLevel) {
  const multipliers = {
    sedentary: 1.2,
    lightly_active: 1.375,
    moderately_active: 1.55,
    very_active: 1.725,
    extra_active: 1.9,
  }
  return bmr * (multipliers[activityLevel] || 1.55)
}

/**
 * Calculate calorie target based on goal
 */
export function calculateCalorieTarget(tdee, goal) {
  switch (goal) {
    case 'lose_weight':
      return Math.round(tdee - 500)
    case 'gain_muscle':
    case 'gain_weight':
      return Math.round(tdee + 300)
    case 'maintain':
    default:
      return Math.round(tdee)
  }
}

/**
 * Calculate macro grams from percentage and total calories
 */
export function calculateMacros(totalCalories, proteinPct, carbsPct, fatPct) {
  return {
    protein: Math.round((totalCalories * proteinPct / 100) / 4),
    carbs: Math.round((totalCalories * carbsPct / 100) / 4),
    fat: Math.round((totalCalories * fatPct / 100) / 9),
  }
}

/**
 * Calculate calories burned from MET value
 */
export function calculateCaloriesBurned(metValue, weightKg, durationMinutes) {
  return Math.round(metValue * weightKg * (durationMinutes / 60))
}

/**
 * Get greeting based on time of day
 */
export function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
}

/**
 * Get initials from a name
 */
export function getInitials(name) {
  if (!name) return '?'
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

/**
 * Truncate text
 */
export function truncate(text, length = 100) {
  if (!text) return ''
  if (text.length <= length) return text
  return text.slice(0, length) + '...'
}

/**
 * Debounce function
 */
export function debounce(fn, delay = 300) {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

/**
 * Percentage helper
 */
export function percentage(value, total) {
  if (!total) return 0
  return Math.min(Math.round((value / total) * 100), 100)
}

/**
 * Validate email
 */
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

/**
 * Password strength checker
 */
export function getPasswordStrength(password) {
  if (!password) return { score: 0, label: '', color: '' }

  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++
  if (/\d/.test(password)) score++
  if (/[^a-zA-Z0-9]/.test(password)) score++

  const levels = [
    { label: 'Very Weak', color: '#f44336' },
    { label: 'Weak', color: '#FF9800' },
    { label: 'Fair', color: '#FFC107' },
    { label: 'Strong', color: '#8BC34A' },
    { label: 'Very Strong', color: '#4CAF50' },
  ]

  const level = levels[Math.min(score, levels.length) - 1] || levels[0]
  return { score, ...level }
}

/**
 * Generate a color from a string (for avatars)
 */
export function stringToColor(str) {
  if (!str) return '#E53935'
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  const colors = ['#E53935', '#FF9800', '#4CAF50', '#2196F3', '#9C27B0', '#00BCD4', '#FF5722', '#607D8B']
  return colors[Math.abs(hash) % colors.length]
}
