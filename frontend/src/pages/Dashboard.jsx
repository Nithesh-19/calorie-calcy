import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import fitnessService from '../services/fitnessService'
import {
  Flame,
  UtensilsCrossed,
  Dumbbell,
  Droplets,
  Footprints,
  Moon,
  AlertTriangle,
  Plus,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  Salad,
  Bot,
  Activity,
  Calendar,
  Zap
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts'

export default function Dashboard() {
  const { user } = useAuth()
  const { addToast } = useToast()

  const [loading, setLoading] = useState(true)
  const [data, setData] = useState(null)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [overloadModalOpen, setOverloadModalOpen] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [loggingWater, setLoggingWater] = useState(false)

  const loadDashboard = async (date) => {
    try {
      setLoading(true)
      const res = await fitnessService.getDashboard(date)
      setData(res)

      // If calorie exceeded, fetch activity suggestions
      if (res.calorieExceeded && res.excessCalories > 0) {
        try {
          const suggRes = await fitnessService.getActivitySuggestions(res.excessCalories)
          setSuggestions(suggRes || [])
        } catch (ignored) {}
      }
    } catch (err) {
      addToast({ type: 'error', message: err.message || 'Failed to load dashboard data' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard(selectedDate)
  }, [selectedDate])

  const handleQuickWater = async (amount = 250) => {
    try {
      setLoggingWater(true)
      await fitnessService.logWater({
        amountMl: amount,
        logDate: selectedDate,
      })
      addToast({ type: 'success', message: `+${amount}ml water logged!` })
      await loadDashboard(selectedDate)
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to log water' })
    } finally {
      setLoggingWater(false)
    }
  }

  const handleLogSuggestedActivity = async (sugg) => {
    try {
      await fitnessService.logActivity({
        activityName: sugg.title,
        activityType: sugg.activityType,
        durationMinutes: sugg.suggestedDurationMinutes,
        caloriesBurned: sugg.estimatedCaloriesBurned,
        date: selectedDate,
        notes: 'Logged from Calorie Overload recommendation'
      })
      addToast({ type: 'success', message: `${sugg.title} logged! Updated burned calories.` })
      setOverloadModalOpen(false)
      await loadDashboard(selectedDate)
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to log suggested activity' })
    }
  }

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-400 text-xs font-semibold tracking-wider uppercase">Loading your daily fitness blueprint...</p>
      </div>
    )
  }

  const caloriePercentage = data?.dailyCalorieTarget
    ? Math.min(100, Math.round((data.caloriesConsumed / data.dailyCalorieTarget) * 100))
    : 0

  const proteinPercentage = data?.dailyProteinTarget
    ? Math.min(100, Math.round((data.proteinConsumed / data.dailyProteinTarget) * 100))
    : 0

  const carbPercentage = data?.dailyCarbTarget
    ? Math.min(100, Math.round((data.carbsConsumed / data.dailyCarbTarget) * 100))
    : 0

  const fatPercentage = data?.dailyFatTarget
    ? Math.min(100, Math.round((data.fatConsumed / data.dailyFatTarget) * 100))
    : 0

  const waterPercentage = data?.dailyWaterTargetMl
    ? Math.min(100, Math.round((data.waterConsumedMl / data.dailyWaterTargetMl) * 100))
    : 0

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* 1. Header Banner & Date Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-charcoal/40 border border-charcoal-light/60 p-6 rounded-3xl backdrop-blur-md">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Hello, {data?.userName || user?.fullName || 'Athlete'}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-primary/20 text-primary border border-primary/30">
              {data?.primaryGoal?.replace('_', ' ') || 'ACTIVE'}
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Current Weight: <span className="text-white font-semibold">{data?.currentWeight || '--'} kg</span> &bull; Target: <span className="text-primary font-semibold">{data?.targetWeight || '--'} kg</span>
          </p>
        </div>

        {/* Date Selector */}
        <div className="flex items-center space-x-2 bg-dark/80 px-3 py-2 rounded-xl border border-charcoal">
          <Calendar className="w-4 h-4 text-gray-400" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent text-xs text-white focus:outline-none cursor-pointer"
          />
        </div>
      </div>

      {/* 2. Calorie Overload Alert Banner (Intelligent monitoring) */}
      {data?.calorieExceeded && (
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-slideDown">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-6 h-6 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm text-white">
                Daily Calorie Target Exceeded (+{data.excessCalories} kcal)
              </p>
              <p className="text-xs text-amber-200/80 leading-relaxed mt-0.5">
                Remember: daily targets are guidelines, not strict pass/fail grades. Keep stress low. Would you like gentle physical activity ideas to rebalance?
              </p>
            </div>
          </div>
          <button
            onClick={() => setOverloadModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-amber-500 text-dark font-extrabold text-xs shadow-md shadow-amber-500/20 hover:bg-amber-400 transition-colors whitespace-nowrap self-end sm:self-auto"
          >
            View Activity Options
          </button>
        </div>
      )}

      {/* 3. Primary Calorie & Macro Target Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Main Calorie Ring Card */}
        <div className="md:col-span-2 p-6 rounded-3xl bg-charcoal/50 border border-charcoal-light/60 flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Energy Balance</p>
              <h3 className="text-xl font-black text-white mt-0.5">Calories Remaining</h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center text-primary">
              <Flame className="w-5 h-5" />
            </div>
          </div>

          <div className="flex items-baseline space-x-3 my-2">
            <span className={`text-4xl sm:text-5xl font-black tracking-tight ${data?.remainingCalories < 0 ? 'text-amber-400' : 'text-primary'}`}>
              {data?.remainingCalories || 0}
            </span>
            <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider">kcal left</span>
          </div>

          {/* Calorie Progress Bar */}
          <div className="space-y-1.5 my-3">
            <div className="flex justify-between text-xs">
              <span className="text-gray-400">Target: <strong className="text-white">{data?.dailyCalorieTarget}</strong></span>
              <span className="text-gray-400">Consumed: <strong className="text-white">{data?.caloriesConsumed}</strong></span>
              <span className="text-gray-400">Burned: <strong className="text-emerald-400">+{data?.caloriesBurned}</strong></span>
            </div>
            <div className="h-2.5 w-full bg-dark rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  data?.calorieExceeded ? 'bg-amber-500' : 'bg-primary'
                }`}
                style={{ width: `${caloriePercentage}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-gray-400 pt-2 border-t border-charcoal">
            <span>Burned from activities: {data?.caloriesBurned || 0} kcal</span>
            <Link to="/food-tracker" className="text-primary hover:underline font-bold flex items-center">
              Log Meal <ArrowRight className="w-3 h-3 ml-1" />
            </Link>
          </div>
        </div>

        {/* Protein Card */}
        <div className="p-6 rounded-3xl bg-charcoal/50 border border-charcoal-light/60 flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Protein</p>
            <span className="text-xs font-extrabold text-blue-400">{proteinPercentage}%</span>
          </div>
          <div>
            <span className="text-3xl font-black text-white">{data?.proteinConsumed || 0}</span>
            <span className="text-xs text-gray-400 ml-1">/ {data?.dailyProteinTarget || 0}g</span>
          </div>
          <div className="h-2 w-full bg-dark rounded-full overflow-hidden my-3">
            <div
              className="h-full bg-blue-500 transition-all duration-500 rounded-full"
              style={{ width: `${proteinPercentage}%` }}
            />
          </div>
          <p className="text-[10px] text-gray-400">Crucial for muscle synthesis & satiety</p>
        </div>

        {/* Carbs & Fat Card */}
        <div className="p-6 rounded-3xl bg-charcoal/50 border border-charcoal-light/60 flex flex-col justify-between shadow-xl">
          <div className="space-y-3">
            {/* Carbs */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold text-gray-400 uppercase tracking-wider text-[10px]">Carbohydrates</span>
                <span className="text-amber-400 font-bold text-[10px]">{data?.carbsConsumed}/{data?.dailyCarbTarget}g</span>
              </div>
              <div className="h-1.5 w-full bg-dark rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-all duration-500 rounded-full"
                  style={{ width: `${carbPercentage}%` }}
                />
              </div>
            </div>

            {/* Fats */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold text-gray-400 uppercase tracking-wider text-[10px]">Healthy Fats</span>
                <span className="text-rose-400 font-bold text-[10px]">{data?.fatConsumed}/{data?.dailyFatTarget}g</span>
              </div>
              <div className="h-1.5 w-full bg-dark rounded-full overflow-hidden">
                <div
                  className="h-full bg-rose-500 transition-all duration-500 rounded-full"
                  style={{ width: `${fatPercentage}%` }}
                />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-charcoal text-[10px] text-gray-400">
            Balanced fuel for high-intensity training
          </div>
        </div>
      </div>

      {/* 4. Quick Action Buttons Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
        <Link
          to="/food-tracker"
          className="p-3 rounded-2xl bg-charcoal/40 hover:bg-charcoal border border-charcoal flex flex-col items-center justify-center space-y-1.5 text-center transition-transform hover:scale-105 group"
        >
          <UtensilsCrossed className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
          <span className="text-xs font-semibold text-gray-200">Log Food</span>
        </Link>

        <Link
          to="/workouts"
          className="p-3 rounded-2xl bg-charcoal/40 hover:bg-charcoal border border-charcoal flex flex-col items-center justify-center space-y-1.5 text-center transition-transform hover:scale-105 group"
        >
          <Dumbbell className="w-5 h-5 text-blue-400 group-hover:scale-110 transition-transform" />
          <span className="text-xs font-semibold text-gray-200">Add Workout</span>
        </Link>

        <button
          onClick={() => handleQuickWater(250)}
          disabled={loggingWater}
          className="p-3 rounded-2xl bg-charcoal/40 hover:bg-charcoal border border-charcoal flex flex-col items-center justify-center space-y-1.5 text-center transition-transform hover:scale-105 group"
        >
          <Droplets className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
          <span className="text-xs font-semibold text-gray-200">+250ml Water</span>
        </button>

        <Link
          to="/diet-plans"
          className="p-3 rounded-2xl bg-charcoal/40 hover:bg-charcoal border border-charcoal flex flex-col items-center justify-center space-y-1.5 text-center transition-transform hover:scale-105 group"
        >
          <Salad className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
          <span className="text-xs font-semibold text-gray-200">Diet Plan</span>
        </Link>

        <Link
          to="/progress"
          className="p-3 rounded-2xl bg-charcoal/40 hover:bg-charcoal border border-charcoal flex flex-col items-center justify-center space-y-1.5 text-center transition-transform hover:scale-105 group"
        >
          <TrendingUp className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-transform" />
          <span className="text-xs font-semibold text-gray-200">Track Weight</span>
        </Link>

        <Link
          to="/ai-coach"
          className="p-3 rounded-2xl bg-primary/20 hover:bg-primary/30 border border-primary/40 flex flex-col items-center justify-center space-y-1.5 text-center transition-transform hover:scale-105 group"
        >
          <Bot className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
          <span className="text-xs font-bold text-white">Ask CALCY</span>
        </Link>
      </div>

      {/* 5. Health Trackers Mini Grid: Water, Steps, Sleep */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Water */}
        <div className="p-5 rounded-2xl bg-charcoal/40 border border-charcoal flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Hydration</p>
              <p className="text-base font-bold text-white">
                {data?.waterConsumedMl || 0} <span className="text-xs text-gray-400">/ {data?.dailyWaterTargetMl || 2500} ml</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => handleQuickWater(500)}
            className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-xs font-bold transition-colors"
          >
            +500ml
          </button>
        </div>

        {/* Steps */}
        <div className="p-5 rounded-2xl bg-charcoal/40 border border-charcoal flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Footprints className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Steps Today</p>
              <p className="text-base font-bold text-white">
                {data?.stepsWalked || 0} <span className="text-xs text-gray-400">/ {data?.dailyStepTarget || 10000}</span>
              </p>
            </div>
          </div>
          <Link to="/steps" className="text-xs text-primary hover:underline font-bold">
            Log
          </Link>
        </div>

        {/* Sleep */}
        <div className="p-5 rounded-2xl bg-charcoal/40 border border-charcoal flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Sleep Duration</p>
              <p className="text-base font-bold text-white">
                {Math.floor((data?.sleepDurationMinutes || 0) / 60)}h {(data?.sleepDurationMinutes || 0) % 60}m
              </p>
            </div>
          </div>
          <Link to="/sleep" className="text-xs text-primary hover:underline font-bold">
            Log
          </Link>
        </div>
      </div>

      {/* 6. Charts & Recent Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* 7-Day Calorie History Recharts Graph */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-charcoal/40 border border-charcoal-light/60">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-white">7-Day Calorie Intake vs Burn</h3>
              <p className="text-xs text-gray-400">Daily calorie consumption compared to target</p>
            </div>
            <span className="text-xs font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-full border border-primary/20">
              Target: {data?.dailyCalorieTarget} kcal
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.weeklyCalories || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                <XAxis dataKey="day" stroke="#888888" fontSize={11} />
                <YAxis stroke="#888888" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#181818', borderColor: '#333', borderRadius: '12px' }}
                  labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="consumed" name="Consumed (kcal)" fill="#E53935" radius={[6, 6, 0, 0]} />
                <Bar dataKey="burned" name="Burned (kcal)" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Today's Workout Summary */}
        <div className="p-6 rounded-3xl bg-charcoal/40 border border-charcoal-light/60 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Today's Workout</h3>
              <Link to="/workouts" className="text-xs text-primary font-bold hover:underline">
                View All
              </Link>
            </div>

            {data?.todaysWorkouts && data.todaysWorkouts.length > 0 ? (
              <div className="space-y-3">
                {data.todaysWorkouts.map((w) => (
                  <div key={w.id} className="p-3.5 rounded-xl bg-dark/60 border border-charcoal flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-white">{w.name}</p>
                      <p className="text-[10px] text-gray-400">{w.durationMinutes} mins &bull; {w.type}</p>
                    </div>
                    {w.completed ? (
                      <span className="flex items-center text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded">
                        <CheckCircle2 className="w-3 h-3 mr-1" /> Done
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-gray-400 bg-charcoal px-2 py-1 rounded">
                        Scheduled
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 space-y-2">
                <Dumbbell className="w-8 h-8 text-gray-600 mx-auto" />
                <p className="text-xs text-gray-400">No workout scheduled today.</p>
                <Link
                  to="/workouts"
                  className="inline-block mt-2 px-3 py-1.5 rounded-lg bg-primary/20 text-primary text-xs font-bold hover:bg-primary/30 transition-colors"
                >
                  Generate Routine
                </Link>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-charcoal text-[11px] text-gray-400 flex justify-between">
            <span>Completed Today:</span>
            <span className="font-bold text-white">{data?.totalWorkoutsCompletedToday || 0} / {data?.totalWorkoutsScheduledToday || 0}</span>
          </div>
        </div>
      </div>

      {/* 7. Today's Meals Summary */}
      <div className="p-6 rounded-3xl bg-charcoal/40 border border-charcoal-light/60">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-white">Today's Meal Entries</h3>
            <p className="text-xs text-gray-400">Recorded food items categorized by meal type</p>
          </div>
          <Link
            to="/food-tracker"
            className="px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-md shadow-primary/20 transition-all flex items-center"
          >
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Meal
          </Link>
        </div>

        {data?.todaysMeals && data.todaysMeals.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {data.todaysMeals.map((meal) => (
              <div key={meal.id} className="p-3.5 rounded-2xl bg-dark/60 border border-charcoal flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[10px] text-primary font-bold uppercase tracking-wider mb-1">
                    <span>{meal.mealCategory?.replace('_', ' ')}</span>
                    <span className="text-gray-400 font-normal">{typeof meal.time === 'string' ? meal.time.substring(0, 5) : String(meal.time || '')}</span>
                  </div>
                  <p className="text-xs font-bold text-white truncate">{meal.foodName}</p>
                  <p className="text-[10px] text-gray-400">{meal.quantity} {meal.unit}</p>
                </div>
                <div className="pt-3 border-t border-charcoal/60 mt-2 flex items-center justify-between text-[10px]">
                  <span className="font-bold text-white">{meal.calories} kcal</span>
                  <span className="text-gray-400">P:{meal.protein}g C:{meal.carbs}g F:{meal.fat}g</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 space-y-2">
            <UtensilsCrossed className="w-8 h-8 text-gray-600 mx-auto" />
            <p className="text-xs text-gray-400">No food logged yet today.</p>
            <Link
              to="/food-tracker"
              className="inline-block text-xs text-primary font-bold hover:underline"
            >
              Start tracking breakfast or snacks &rarr;
            </Link>
          </div>
        )}
      </div>

      {/* 8. Calorie Overload Modal with Activity Suggestions */}
      {overloadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="max-w-lg w-full bg-charcoal border border-charcoal-light rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-charcoal-light pb-4">
              <div className="flex items-center space-x-2 text-amber-400">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-lg font-black text-white">Calorie Overload Recommendations</h3>
              </div>
              <button
                onClick={() => setOverloadModalOpen(false)}
                className="text-gray-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed">
              You exceeded your target by <strong className="text-amber-400">{data?.excessCalories} kcal</strong>. 
              Here are safe, MET-calibrated activities to help balance energy without extreme fatigue:
            </p>

            <div className="space-y-2.5 max-h-80 overflow-y-auto custom-scrollbar pr-1">
              {suggestions.map((sugg, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-dark/80 border border-charcoal hover:border-primary/50 transition-colors flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-bold text-white">{sugg.title}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      Suggested: <strong className="text-white">{sugg.suggestedDurationMinutes} mins</strong> &bull; Burns ~<strong className="text-emerald-400">{sugg.estimatedCaloriesBurned} kcal</strong>
                    </p>
                  </div>
                  <button
                    onClick={() => handleLogSuggestedActivity(sugg)}
                    className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-dark text-white text-[11px] font-bold shadow transition-colors"
                  >
                    Log Activity
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-charcoal flex justify-end">
              <button
                onClick={() => setOverloadModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-charcoal-light hover:bg-charcoal text-white text-xs font-semibold transition-colors"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
