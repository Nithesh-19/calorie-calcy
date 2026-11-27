import { useState, useEffect } from 'react'
import { useToast } from '../contexts/ToastContext'
import fitnessService from '../services/fitnessService'
import {
  Droplets,
  Plus,
  Calendar,
  Sparkles,
  CheckCircle2,
  Clock
} from 'lucide-react'

export default function WaterTracker() {
  const { addToast } = useToast()
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [summary, setSummary] = useState({ totalConsumedMl: 0, targetMl: 2500, percentage: 0 })
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [customMl, setCustomMl] = useState(250)

  const loadData = async (date) => {
    try {
      setLoading(true)
      const sum = await fitnessService.getWaterSummary(date)
      setSummary(sum || { totalConsumedMl: 0, targetMl: 2500, percentage: 0 })

      const history = await fitnessService.getWaterLogs(date)
      setLogs(history || [])
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to load water data' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData(selectedDate)
  }, [selectedDate])

  const handleQuickAdd = async (amount) => {
    try {
      await fitnessService.logWater({
        amountMl: amount,
        logDate: selectedDate
      })
      addToast({ type: 'success', message: `+${amount}ml logged!` })
      await loadData(selectedDate)
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to log water' })
    }
  }

  return (
    <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-charcoal/40 border border-charcoal-light/60 p-6 rounded-3xl backdrop-blur-md">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center">
            <Droplets className="w-7 h-7 text-cyan-400 mr-2" />
            Hydration Tracker
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Maintain cellular hydration, boost metabolic rate, and eliminate water retention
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

      {/* Main Hydration Visual Ring Card */}
      <div className="p-8 rounded-3xl bg-charcoal/50 border border-charcoal-light/60 text-center space-y-6 shadow-2xl relative overflow-hidden">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">Daily Hydration Progress</p>
          <div className="flex items-baseline justify-center space-x-2">
            <span className="text-5xl sm:text-6xl font-black text-white">{summary.totalConsumedMl}</span>
            <span className="text-lg text-gray-400 font-bold">/ {summary.targetMl} ml</span>
          </div>
          <p className="text-xs text-gray-400">
            {summary.percentage >= 100
              ? '🎉 Hydration Goal Achieved for today! Excellent work.'
              : `${summary.targetMl - summary.totalConsumedMl} ml remaining to reach your recommended target.`}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="max-w-md mx-auto space-y-2">
          <div className="h-4 w-full bg-dark rounded-full overflow-hidden p-0.5 border border-charcoal">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, summary.percentage)}%` }}
            />
          </div>
          <span className="text-xs font-extrabold text-cyan-300">{summary.percentage}% Hydrated</span>
        </div>

        {/* Quick Add Buttons Ribbon */}
        <div className="pt-4 border-t border-charcoal">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Quick Add Presets:</p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {[150, 250, 500, 750, 1000].map(amount => (
              <button
                key={amount}
                onClick={() => handleQuickAdd(amount)}
                className="px-4 py-2.5 rounded-2xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-extrabold text-xs transition-all hover:scale-105 active:scale-95"
              >
                +{amount} ml
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Today's Water Logs */}
      <div className="p-6 rounded-3xl bg-charcoal/40 border border-charcoal-light/60 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center">
          <Clock className="w-4 h-4 text-cyan-400 mr-2" />
          Today's Logged Drinks
        </h3>

        {logs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {logs.map((log) => (
              <div
                key={log.id}
                className="p-3.5 rounded-2xl bg-dark/70 border border-charcoal flex items-center justify-between"
              >
                <div className="flex items-center space-x-2.5">
                  <Droplets className="w-4 h-4 text-cyan-400" />
                  <div>
                    <p className="text-sm font-bold text-white">+{log.amountMl} ml</p>
                    <p className="text-[10px] text-gray-500">{typeof log.logTime === 'string' ? log.logTime.substring(0, 5) : (log.logTime ? String(log.logTime) : 'Logged')}</p>
                  </div>
                </div>
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-gray-500 text-center py-6">No water logs for this date yet. Tap a preset above to drink up!</p>
        )}
      </div>

    </div>
  )
}
