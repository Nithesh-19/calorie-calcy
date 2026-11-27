import { useState, useEffect } from 'react'
import { useToast } from '../contexts/ToastContext'
import fitnessService from '../services/fitnessService'
import {
  Footprints,
  Plus,
  Calendar,
  Flame,
  MapPin,
  Trophy,
  CheckCircle2,
  TrendingUp,
  Clock,
  Target
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine
} from 'recharts'

export default function StepTracker() {
  const { addToast } = useToast()
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [todayLog, setTodayLog] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [stepInput, setStepInput] = useState('')
  const [stepGoal, setStepGoal] = useState(() => {
    return parseInt(localStorage.getItem('calorie-calcy-step-goal') || '10000', 10)
  })
  const [editingGoal, setEditingGoal] = useState(false)
  const [newGoalInput, setNewGoalInput] = useState('10000')

  const loadData = async (date) => {
    try {
      setLoading(true)
      const current = await fitnessService.getTodaySteps(date)
      setTodayLog(current || null)
      if (current?.stepCount) {
        setStepInput(current.stepCount.toString())
      } else {
        setStepInput('')
      }

      // Fetch past 7 days for chart
      const start = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      const end = new Date().toISOString().split('T')[0]
      const hist = await fitnessService.getStepHistory(start, end)
      setHistory(hist || [])
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to load step data' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData(selectedDate)
  }, [selectedDate])

  const handleSaveSteps = async (countToSave) => {
    const val = countToSave !== undefined ? countToSave : parseInt(stepInput, 10)
    if (isNaN(val) || val < 0) {
      addToast({ type: 'error', message: 'Please enter a valid step count' })
      return
    }

    try {
      const res = await fitnessService.logSteps({
        stepCount: val,
        logDate: selectedDate
      })
      setTodayLog(res)
      setStepInput(val.toString())
      addToast({ type: 'success', message: `${val.toLocaleString()} steps logged!` })
      await loadData(selectedDate)
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to save steps' })
    }
  }

  const handleQuickAdd = (increment) => {
    const current = todayLog?.stepCount || 0
    const nextVal = current + increment
    handleSaveSteps(nextVal)
  }

  const handleSaveGoal = () => {
    const parsed = parseInt(newGoalInput, 10)
    if (isNaN(parsed) || parsed <= 0) {
      addToast({ type: 'error', message: 'Enter a valid daily goal' })
      return
    }
    setStepGoal(parsed)
    localStorage.setItem('calorie-calcy-step-goal', parsed.toString())
    setEditingGoal(false)
    addToast({ type: 'success', message: `Daily goal updated to ${parsed.toLocaleString()} steps!` })
  }

  const currentSteps = todayLog?.stepCount || 0
  const distanceKm = todayLog?.distanceKm || Math.round((currentSteps * 0.000762) * 100) / 100
  const caloriesBurned = todayLog?.caloriesBurned || Math.round(currentSteps * 0.04)
  const progressPercent = Math.min(100, Math.round((currentSteps / stepGoal) * 100))

  // Prepare chart data for last 7 days
  const chartData = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const entry = history.find(h => h.logDate === d)
    chartData.push({
      date: d.substring(5), // MM-DD
      steps: entry ? entry.stepCount : 0,
      fullDate: d
    })
  }

  return (
    <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-charcoal/40 border border-charcoal-light/60 p-6 rounded-3xl backdrop-blur-md">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center">
            <Footprints className="w-7 h-7 text-emerald-400 mr-2" />
            Step Tracker & NEAT
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Track daily non-exercise physical activity, elevate basal calorie burn, and improve cardio health
          </p>
        </div>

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

      {/* Main Step Stats Card */}
      <div className="p-8 rounded-3xl bg-charcoal/50 border border-charcoal-light/60 text-center space-y-6 shadow-2xl relative overflow-hidden">
        
        {/* Step Numbers & Goal */}
        <div className="space-y-2">
          <div className="flex items-center justify-center space-x-2">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Daily Step Progress</p>
            <button
              onClick={() => {
                setNewGoalInput(stepGoal.toString())
                setEditingGoal(true)
              }}
              className="text-[10px] text-gray-400 hover:text-emerald-300 underline"
            >
              (Edit Goal)
            </button>
          </div>

          <div className="flex items-baseline justify-center space-x-2">
            <span className="text-5xl sm:text-6xl font-black text-white tracking-tight">
              {currentSteps.toLocaleString()}
            </span>
            <span className="text-lg text-gray-400 font-bold">/ {stepGoal.toLocaleString()} steps</span>
          </div>

          <p className="text-xs text-gray-400">
            {currentSteps >= stepGoal ? (
              <span className="text-emerald-400 font-bold flex items-center justify-center gap-1">
                <Trophy className="w-4 h-4 inline" /> Goal Accomplished! Stride Master badge unlocked.
              </span>
            ) : (
              `${(stepGoal - currentSteps).toLocaleString()} steps remaining to achieve today's goal`
            )}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="max-w-md mx-auto space-y-2">
          <div className="h-4 w-full bg-dark rounded-full overflow-hidden p-0.5 border border-charcoal">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-700"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-xs font-bold text-gray-400">
            <span>0%</span>
            <span className="text-emerald-400 font-extrabold">{progressPercent}% Completed</span>
            <span>100%</span>
          </div>
        </div>

        {/* Derived Metrics Grid */}
        <div className="grid grid-cols-2 gap-4 max-w-md mx-auto pt-2">
          <div className="p-4 rounded-2xl bg-dark/70 border border-charcoal/80 flex items-center space-x-3 text-left">
            <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] text-gray-400 font-medium">Estimated Distance</p>
              <p className="text-base font-bold text-white">{distanceKm} km</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-dark/70 border border-charcoal/80 flex items-center space-x-3 text-left">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] text-gray-400 font-medium">Active Burn</p>
              <p className="text-base font-bold text-white">~{caloriesBurned} kcal</p>
            </div>
          </div>
        </div>

        {/* Manual Step Log Input Form */}
        <div className="pt-6 border-t border-charcoal max-w-md mx-auto space-y-3">
          <label className="text-xs font-bold text-gray-300 block text-left">
            Log or Update Step Count for {selectedDate}:
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              value={stepInput}
              onChange={(e) => setStepInput(e.target.value)}
              placeholder="e.g. 8500"
              min="0"
              className="flex-1 bg-dark/90 border border-charcoal-light/60 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
            <button
              onClick={() => handleSaveSteps()}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-dark font-extrabold text-xs shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95"
            >
              Save Steps
            </button>
          </div>

          {/* Quick Increment Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <span className="text-[11px] text-gray-400 font-semibold mr-1">Quick Add:</span>
            {[1000, 2500, 5000].map(inc => (
              <button
                key={inc}
                onClick={() => handleQuickAdd(inc)}
                className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold text-xs transition-colors"
              >
                +{inc.toLocaleString()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Weekly Step Bar Chart */}
      <div className="p-6 rounded-3xl bg-charcoal/40 border border-charcoal-light/60 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center">
              <TrendingUp className="w-4 h-4 text-emerald-400 mr-2" />
              7-Day Walking Consistency
            </h3>
            <p className="text-xs text-gray-400">Daily step totals compared to your {stepGoal.toLocaleString()} goal</p>
          </div>
          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full">
            NEAT Trend
          </span>
        </div>

        <div className="h-60 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
              <XAxis dataKey="date" stroke="#888888" fontSize={11} />
              <YAxis stroke="#888888" fontSize={11} />
              <Tooltip
                contentStyle={{ backgroundColor: '#181818', borderColor: '#333', borderRadius: '12px' }}
                labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                formatter={(val) => [`${val.toLocaleString()} steps`, 'Steps']}
              />
              <ReferenceLine y={stepGoal} stroke="#10B981" strokeDasharray="4 4" label={{ value: 'Goal', fill: '#10B981', fontSize: 10, position: 'right' }} />
              <Bar dataKey="steps" fill="#10B981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Goal Edit Modal */}
      {editingGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-charcoal border border-charcoal-light rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white flex items-center">
              <Target className="w-5 h-5 text-emerald-400 mr-2" />
              Edit Daily Step Goal
            </h3>
            <p className="text-xs text-gray-400">
              Set your target for daily walking. The World Health Organization recommends 7,000–10,000 steps daily for optimal health.
            </p>
            <input
              type="number"
              value={newGoalInput}
              onChange={(e) => setNewGoalInput(e.target.value)}
              min="1000"
              step="500"
              className="w-full bg-dark border border-charcoal-light rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setEditingGoal(false)}
                className="px-4 py-2 rounded-xl bg-charcoal-light text-gray-300 hover:text-white text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveGoal}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-dark font-extrabold text-xs"
              >
                Save Target
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
