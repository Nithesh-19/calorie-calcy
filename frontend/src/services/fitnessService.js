import api from './api'

export const fitnessService = {
  // Dashboard & Calculations
  getDashboard: (date) => api.get('/fitness/dashboard', { params: { date } }),
  getCalculations: (params) => api.get('/fitness/calculations', { params }),

  // Profile & Onboarding
  getProfile: () => api.get('/profile'),
  updateProfile: (data) => api.put('/profile', data),
  completeOnboarding: (data) => api.post('/profile/onboard', data),

  // Food & Nutrition
  getFoodEntries: (date) => api.get('/food-entries', { params: { date } }),
  addFoodEntry: (data) => api.post('/food-entries', data),
  updateFoodEntry: (id, data) => api.put(`/food-entries/${id}`, data),
  deleteFoodEntry: (id) => api.delete(`/food-entries/${id}`),
  toggleFavoriteFood: (id) => api.post(`/food-entries/${id}/favorite`),
  getFavoriteFoods: () => api.get('/food-entries/favorites'),
  searchFoods: (q) => api.get('/foods/search', { params: { q } }),

  // Activities & Suggestions
  getActivities: (date) => api.get('/activities', { params: { date } }),
  logActivity: (data) => api.post('/activities', data),
  deleteActivity: (id) => api.delete(`/activities/${id}`),
  getActivitySuggestions: (excessCalories) => api.get('/activities/suggestions', { params: { excessCalories } }),

  // Diet Plans
  generateDietPlan: (type, days) => api.post('/diet-plans/generate', null, { params: { type, days } }),
  getActiveDietPlan: () => api.get('/diet-plans/active'),
  getAllDietPlans: () => api.get('/diet-plans'),
  getDietPlanById: (id) => api.get(`/diet-plans/${id}`),
  deleteDietPlan: (id) => api.delete(`/diet-plans/${id}`),
  trackDietMeal: (mealId) => api.post(`/diet-plans/meals/${mealId}/track`),

  // Workouts & Exercises
  getExercises: (params) => api.get('/exercises', { params }),
  getWorkouts: (startDate, endDate) => api.get('/workouts', { params: { startDate, endDate } }),
  createWorkout: (data) => api.post('/workouts', data),
  getWorkout: (id) => api.get(`/workouts/${id}`),
  completeWorkout: (id) => api.post(`/workouts/${id}/complete`),
  deleteWorkout: (id) => api.delete(`/workouts/${id}`),
  generateWorkout: (splitType) => api.post('/workouts/generate', null, { params: { splitType } }),

  // Health Trackers (Water, Sleep, Steps)
  logWater: (data) => api.post('/water', data),
  getWaterLogs: (date) => api.get('/water', { params: { date } }),
  getWaterSummary: (date) => api.get('/water/summary', { params: { date } }),

  logSleep: (data) => api.post('/sleep', data),
  getSleepHistory: (startDate, endDate) => api.get('/sleep', { params: { startDate, endDate } }),
  getTodaySleep: (date) => api.get('/sleep/today', { params: { date } }),

  logSteps: (data) => api.post('/steps', data),
  getStepHistory: (startDate, endDate) => api.get('/steps', { params: { startDate, endDate } }),
  getTodaySteps: (date) => api.get('/steps/today', { params: { date } }),

  // Progress Tracking & Analytics
  logWeight: (data) => api.post('/progress/weight', data),
  getWeightHistory: () => api.get('/progress/weight'),
  logMeasurement: (data) => api.post('/progress/measurements', data),
  getMeasurementHistory: () => api.get('/progress/measurements'),
  getAnalytics: (days) => api.get('/progress/analytics', { params: { days } }),
  uploadProgressPhoto: (formData) => api.post('/progress/photos', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getProgressPhotos: () => api.get('/progress/photos'),
  deleteProgressPhoto: (id) => api.delete(`/progress/photos/${id}`),

  // AI Fitness Coach
  sendAiMessage: (data) => api.post('/ai/chat', data),
  getAiConversations: () => api.get('/ai/conversations'),
  getAiMessages: (conversationId) => api.get(`/ai/conversations/${conversationId}/messages`),
  deleteAiConversation: (conversationId) => api.delete(`/ai/conversations/${conversationId}`),

  // Achievements
  getAchievements: () => api.get('/achievements'),

  // Settings & Notifications
  getNotificationPreferences: () => api.get('/settings/notifications'),
  updateNotificationPreferences: (data) => api.put('/settings/notifications', data),
  changePassword: (data) => api.post('/settings/change-password', data),
  exportUserData: () => api.get('/settings/export-data'),
  deleteAccount: () => api.delete('/settings/account'),
}

export default fitnessService
