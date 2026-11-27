import { useState, useEffect } from 'react'
import { useToast } from '../contexts/ToastContext'
import fitnessService from '../services/fitnessService'
import {
  Moon,
  Calendar,
  Clock,
  Star,
  CheckCircle2,
  Sparkles
} from 'lucide-react'

export default function SleepTracker() {
  const { addToast } = useToast()
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  const [form, setForm] = useState({
    sleepTime: '23:00',
    wakeTime: '07:00',
    qualityScore: 8,
    notes: 'Restful, woke up refreshed'
  })

  const loadData = async () => {
    try {
      setLoading(true)
      const data = await fitnessService.getSleepHistory()
      setHistory(data || [])
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to load sleep data' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleSaveSleep = async (e) => {
    e.preventDefault()

    // Calculate duration
    const [sH, sM] = form.sleepTime.split(':').map(Number)
    const [wH, wM] = form.wakeTime.split(':').map(Number)

    let totalMins = (wH * 60 + wM) - (sH * 60 + sM)
    if (totalMins < 0) totalMins += 24 * 60 // overnight

    try {
      await fitnessService.logSleep({
        logDate: selectedDate,
        durationMinutes: totalMins,
        qualityScore: form.qualityScore,
        notes: form.notes
      })
      addToast({ type: 'success', message: 'Sleep session recorded!' })
      await loadData()
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to record sleep' })
    }
  }

  return (
    <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-charcoal/40 border border-charcoal-light/60 p-6 rounded-3xl backdrop-blur-md">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center">
            <Moon className="w-7 h-7 text-purple-400 mr-2" />
            Sleep & Recovery Tracker
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Track sleep duration, optimize recovery hormone release, and monitor sleep quality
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

      {/* Sleep Logger Form Card */}
      <div className="p-8 rounded-3xl bg-charcoal/50 border border-charcoal-light/60 shadow-xl space-y-6">
        <h3 className="text-lg font-bold text-white">Record Sleep for {selectedDate}</h3>

        <form onSubmit={handleSaveSleep} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Sleep Time</label>
              <input
                type="time"
                value={form.sleepTime}
                onChange={e => setForm({ ...form, sleepTime: e.target.value })}
                className="w-full px-4 py-2.5 bg-dark border border-charcoal rounded-xl text-white text-sm focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Wake Time</label>
              <input
                type="time"
                value={form.wakeTime}
                onChange={e => setForm({ ...form, wakeTime: e.target.value })}
                className="w-full px-4 py-2.5 bg-dark border border-charcoal rounded-xl text-white text-sm focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">
                Sleep Quality (1 - 10)
              </label>
              <span className="text-xs font-bold text-purple-400">{form.qualityScore} / 10</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={form.qualityScore}
              onChange={e => setForm({ ...form, qualityScore: parseInt(e.target.value) })}
              className="w-full accent-purple-500 cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Notes</label>
            <input
              type="text"
              value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })}
              placeholder="e.g. Deep sleep, didn't wake up during the night"
              className="w-full px-4 py-2.5 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-lg shadow-purple-600/25 transition-all flex items-center space-x-1"
            >
              <CheckCircle2 className="w-4 h-4 mr-1" />
              <span>Save Sleep Record</span>
            </button>
          </div>
        </form>
      </div>

      {/* Sleep History Table */}
      <div className="p-6 rounded-3xl bg-charcoal/40 border border-charcoal-light/60 space-y-4">
        <h3 className="text-base font-bold text-white">Recent Sleep History</h3>

        {history.length > 0 ? (
          <div className="space-y-2">
            {history.map(s => (
              <div
                key={s.id}
                className="p-4 rounded-2xl bg-dark/70 border border-charcoal flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-bold text-white">
                    {Math.floor(s.durationMinutes / 60)}h {s.durationMinutes % 60}m
                  </p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{s.logDate} &bull; Quality: {s.qualityScore}/10</p>
                  {s.notes && <p className="text-[11px] text-gray-500 italic mt-0.5">&ldquo;{s.notes}&rdquo;</p>}
                </div>
                <div className="flex items-center text-purple-400 font-bold">
                  <Moon className="w-4 h-4 mr-1" />
                  <span>{s.qualityScore >= 8 ? 'Optimal' : 'Resting'}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-gray-500 text-center py-6">No sleep logs recorded yet.</p>
        )}
      </div>

    </div>
  )
}
