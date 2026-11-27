import { useState, useEffect } from 'react'
import { useToast } from '../contexts/ToastContext'
import fitnessService from '../services/fitnessService'
import {
  Salad,
  Sparkles,
  Calendar,
  Clock,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  Plus,
  BookOpen,
  Trash2,
  ChevronDown
} from 'lucide-react'

export default function DietPlanner() {
  const { addToast } = useToast()
  const [activePlan, setActivePlan] = useState(null)
  const [allPlans, setAllPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [selectedDay, setSelectedDay] = useState(1)

  // Plan generation options
  const [planType, setPlanType] = useState('STRICT') // STRICT or FLEXIBLE
  const [durationDays, setDurationDays] = useState(7) // 7 or 30

  const loadPlans = async () => {
    try {
      setLoading(true)
      const active = await fitnessService.getActiveDietPlan()
      setActivePlan(active)

      const history = await fitnessService.getAllDietPlans()
      setAllPlans(history || [])
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to load diet plans' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPlans()
  }, [])

  const handleGenerate = async () => {
    try {
      setGenerating(true)
      const newPlan = await fitnessService.generateDietPlan(planType, durationDays)
      setActivePlan(newPlan)
      setSelectedDay(1)
      addToast({ type: 'success', message: `${newPlan.name} generated successfully!` })
      await loadPlans()
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to generate diet plan' })
    } finally {
      setGenerating(false)
    }
  }

  const handleTrackMeal = async (mealId) => {
    try {
      await fitnessService.trackDietMeal(mealId)
      addToast({ type: 'success', message: 'Meal logged directly to your Food Tracker!' })
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to log diet meal' })
    }
  }

  const handleDeletePlan = async (id) => {
    try {
      await fitnessService.deleteDietPlan(id)
      addToast({ type: 'success', message: 'Diet plan removed' })
      await loadPlans()
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to delete plan' })
    }
  }

  // Filter meals for active selected day
  const currentDayMeals = activePlan?.meals?.filter(m => m.dayNumber === selectedDay) || []

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-charcoal/40 border border-charcoal-light/60 p-6 rounded-3xl backdrop-blur-md">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center">
            <Salad className="w-7 h-7 text-emerald-400 mr-2" />
            Personalized Diet Planner
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Tailored nutrition schedules with Indian food options, accurate macros & recipe guidelines
          </p>
        </div>

        {/* Generate CTA Button */}
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-primary to-rose-600 hover:from-primary-dark hover:to-rose-700 text-white font-bold text-xs shadow-xl shadow-primary/25 hover:scale-105 active:scale-95 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
        >
          {generating ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate New Plan</span>
            </>
          )}
        </button>
      </div>

      {/* Plan Mode Selector Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Strict Mode Card */}
        <div
          onClick={() => setPlanType('STRICT')}
          className={`p-5 rounded-3xl border cursor-pointer transition-all ${
            planType === 'STRICT'
              ? 'border-primary bg-primary/10 shadow-lg shadow-primary/15'
              : 'border-charcoal bg-charcoal/40 hover:border-gray-600'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase tracking-widest text-primary">Mode A</span>
            {planType === 'STRICT' && <CheckCircle2 className="w-4 h-4 text-primary" />}
          </div>
          <h3 className="text-base font-bold text-white">Strict Diet Plan</h3>
          <p className="text-xs text-gray-400 mt-1 leading-relaxed">
            Rigid, structured meal schedule with exact gram weights, preparation instructions, and fixed meal timings for maximum fat loss or competition prep.
          </p>
        </div>

        {/* Flexible Mode Card */}
        <div
          onClick={() => setPlanType('FLEXIBLE')}
          className={`p-5 rounded-3xl border cursor-pointer transition-all ${
            planType === 'FLEXIBLE'
              ? 'border-primary bg-primary/10 shadow-lg shadow-primary/15'
              : 'border-charcoal bg-charcoal/40 hover:border-gray-600'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-400">Mode B</span>
            {planType === 'FLEXIBLE' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          </div>
          <h3 className="text-base font-bold text-white">Flexible Diet Plan</h3>
          <p className="text-xs text-gray-400 mt-1 leading-relaxed">
            Lifestyle-friendly choices with easy Indian substitutes (roti, dal, paneer, eggs, chicken) and adjustable meal timings within your overall calorie ceiling.
          </p>
        </div>
      </div>

      {/* Duration Options */}
      <div className="flex items-center space-x-3 text-xs font-semibold text-gray-300">
        <span>Plan Duration:</span>
        <button
          onClick={() => setDurationDays(7)}
          className={`px-3 py-1.5 rounded-xl border transition-colors ${
            durationDays === 7 ? 'bg-charcoal-light border-primary text-white font-bold' : 'border-charcoal bg-charcoal/40 text-gray-400'
          }`}
        >
          7-Day Routine
        </button>
        <button
          onClick={() => setDurationDays(30)}
          className={`px-3 py-1.5 rounded-xl border transition-colors ${
            durationDays === 30 ? 'bg-charcoal-light border-primary text-white font-bold' : 'border-charcoal bg-charcoal/40 text-gray-400'
          }`}
        >
          30-Day Monthly Blueprint
        </button>
      </div>

      {/* Active Plan View */}
      {activePlan ? (
        <div className="space-y-6">
          {/* Plan Header Info */}
          <div className="p-6 rounded-3xl bg-charcoal/40 border border-charcoal-light/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-widest font-extrabold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full border border-primary/20">
                ACTIVE PLAN: {activePlan.type}
              </span>
              <h2 className="text-xl font-black text-white mt-2">{activePlan.name}</h2>
              <p className="text-xs text-gray-400 mt-1">
                Calorie Target: <strong className="text-white">{activePlan.dailyCalorieTarget} kcal</strong> &bull; Protein: <strong className="text-blue-400">{activePlan.dailyProteinTarget}g</strong> &bull; Carbs: <strong className="text-amber-400">{activePlan.dailyCarbTarget}g</strong> &bull; Fat: <strong className="text-rose-400">{activePlan.dailyFatTarget}g</strong>
              </p>
            </div>

            {/* Day Selector Buttons */}
            <div className="flex items-center space-x-1 overflow-x-auto max-w-full sm:max-w-md pb-1 custom-scrollbar">
              {Array.from({ length: Math.min(14, durationDays) }, (_, i) => i + 1).map(d => (
                <button
                  key={d}
                  onClick={() => setSelectedDay(d)}
                  className={`w-9 h-9 rounded-xl text-xs font-bold transition-all flex-shrink-0 ${
                    selectedDay === d
                      ? 'bg-primary text-white shadow-md shadow-primary/30'
                      : 'bg-dark/80 text-gray-400 hover:text-white border border-charcoal'
                  }`}
                >
                  D{d}
                </button>
              ))}
            </div>
          </div>

          {/* Meals for Selected Day */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white flex items-center">
              <Calendar className="w-4 h-4 text-primary mr-2" />
              Day {selectedDay} Meal Schedule
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentDayMeals.map((meal) => (
                <div
                  key={meal.id}
                  className="p-5 rounded-3xl bg-charcoal/40 border border-charcoal hover:border-gray-700 transition-colors flex flex-col justify-between space-y-4 shadow-lg"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold uppercase tracking-wider text-primary text-[10px]">
                        {meal.mealCategory?.replace('_', ' ')}
                      </span>
                      <span className="font-black text-white text-sm">{meal.calories} kcal</span>
                    </div>

                    <h4 className="text-base font-bold text-white leading-snug">{meal.foodName}</h4>
                    
                    {/* Instructions */}
                    {meal.instructions && (
                      <p className="text-xs text-gray-300 italic bg-dark/60 p-2.5 rounded-xl border border-charcoal/60 leading-relaxed">
                        &ldquo;{meal.instructions}&rdquo;
                      </p>
                    )}

                    {/* Alternatives */}
                    {meal.alternatives && (
                      <div className="text-[11px] text-gray-400 pt-1">
                        <strong className="text-gray-300">Indian Alternatives:</strong> {meal.alternatives}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-charcoal flex items-center justify-between text-[11px]">
                    <span className="text-gray-400">
                      P: <strong className="text-blue-400">{meal.protein}g</strong> &bull; C: <strong className="text-amber-400">{meal.carbs}g</strong> &bull; F: <strong className="text-rose-400">{meal.fat}g</strong>
                    </span>

                    <button
                      onClick={() => handleTrackMeal(meal.id)}
                      className="px-3 py-1.5 rounded-xl bg-primary/20 hover:bg-primary text-primary hover:text-white font-bold text-xs transition-colors flex items-center"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" /> Log to Tracker
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-12 text-center rounded-3xl bg-charcoal/30 border border-charcoal space-y-4">
          <BookOpen className="w-12 h-12 text-gray-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Active Diet Plan Yet</h3>
          <p className="text-xs text-gray-400 max-w-md mx-auto">
            Click "Generate New Plan" above to create an automated 7-day or 30-day nutrition schedule tailored to your goals.
          </p>
        </div>
      )}

      {/* Previous Plans History */}
      {allPlans.length > 1 && (
        <div className="p-6 rounded-3xl bg-charcoal/40 border border-charcoal space-y-4">
          <h3 className="text-base font-bold text-white">Previous Diet Plans</h3>
          <div className="space-y-2">
            {allPlans.filter(p => !p.active).map(p => (
              <div key={p.id} className="p-3.5 rounded-2xl bg-dark/60 border border-charcoal flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-white">{p.name}</p>
                  <p className="text-[10px] text-gray-400">{p.dailyCalorieTarget} kcal &bull; {p.type}</p>
                </div>
                <button
                  onClick={() => handleDeletePlan(p.id)}
                  className="text-gray-500 hover:text-red-400 p-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  )
}
