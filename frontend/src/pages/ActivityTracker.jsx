import { useState, useEffect } from 'react'
import { useToast } from '../contexts/ToastContext'
import fitnessService from '../services/fitnessService'
import {
  Activity,
  Plus,
  Trash2,
  Calendar,
  Flame,
  Clock,
  Compass,
  Zap,
  TrendingUp
} from 'lucide-react'

const ACTIVITY_TYPES = [
  { id: 'WALKING', label: 'Brisk Walking', met: 3.5 },
  { id: 'JOGGING', label: 'Light Jogging', met: 7.0 },
  { id: 'RUNNING', label: 'Running', met: 9.8 },
  { id: 'CYCLING', label: 'Cycling', met: 7.5 },
  { id: 'SWIMMING', label: 'Swimming', met: 8.0 },
  { id: 'YOGA', label: 'Yoga / Pilates', met: 3.0 },
  { id: 'DANCING', label: 'Zumba / Dance', met: 4.8 },
  { id: 'WEIGHT_TRAINING', label: 'Weight Training', met: 5.0 },
  { id: 'HIIT', label: 'HIIT Circuit', met: 8.5 },
  { id: 'JUMP_ROPE', label: 'Jump Rope', met: 11.0 },
  { id: 'SPORTS', label: 'Sports (Badminton/Tennis)', met: 7.0 },
  { id: 'OTHER', label: 'Other Activity', met: 4.0 },
]

export default function ActivityTracker() {
  const { addToast } = useToast()
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)

  // Log Modal
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    activityName: 'Morning Brisk Walk',
    activityType: 'WALKING',
    durationMinutes: 30,
    distanceKm: 2.5,
    intensity: 'MODERATE',
    notes: 'Outdoors in the park'
  })

  const loadActivities = async (date) => {
    try {
      setLoading(true)
      const data = await fitnessService.getActivities(date)
      setActivities(data || [])
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to load activities' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadActivities(selectedDate)
  }, [selectedDate])

  const handleLogActivity = async (e) => {
    e.preventDefault()
    try {
      await fitnessService.logActivity({
        ...form,
        date: selectedDate
      })
      addToast({ type: 'success', message: 'Activity logged successfully!' })
      setModalOpen(false)
      await loadActivities(selectedDate)
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to record activity' })
    }
  }

  const handleDelete = async (id) => {
    try {
      await fitnessService.deleteActivity(id)
      addToast({ type: 'success', message: 'Activity entry deleted' })
      setActivities(activities.filter(a => a.id !== id))
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to delete activity' })
    }
  }

  const totalCaloriesBurned = Math.round(activities.reduce((sum, a) => sum + (a.caloriesBurned || 0), 0))
  const totalMinutes = activities.reduce((sum, a) => sum + (a.durationMinutes || 0), 0)

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-charcoal/40 border border-charcoal-light/60 p-6 rounded-3xl backdrop-blur-md">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center">
            <Activity className="w-7 h-7 text-emerald-400 mr-2" />
            Physical Activity Log
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Track daily cardio, steps, walking & sports with documented MET calorie calculations
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2 bg-dark/80 px-3 py-2 rounded-xl border border-charcoal">
            <Calendar className="w-4 h-4 text-gray-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-xs text-white focus:outline-none cursor-pointer"
            />
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-lg shadow-primary/20 transition-all flex items-center space-x-1"
          >
            <Plus className="w-4 h-4 mr-1" />
            <span>Record Activity</span>
          </button>
        </div>
      </div>

      {/* Daily Activity Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-6 rounded-3xl bg-charcoal/40 border border-charcoal flex items-center justify-between">
          <div>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Active Energy Burned</p>
            <p className="text-3xl font-black text-emerald-400 mt-1">{totalCaloriesBurned} <span className="text-xs font-normal">kcal</span></p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
            <Flame className="w-6 h-6" />
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-charcoal/40 border border-charcoal flex items-center justify-between">
          <div>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Total Duration</p>
            <p className="text-3xl font-black text-white mt-1">{totalMinutes} <span className="text-xs font-normal">mins</span></p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-charcoal/40 border border-charcoal flex items-center justify-between">
          <div>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Sessions Completed</p>
            <p className="text-3xl font-black text-primary mt-1">{activities.length}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center">
            <Zap className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Activities Logged List */}
      <div className="p-6 rounded-3xl bg-charcoal/40 border border-charcoal-light/60 space-y-4">
        <h3 className="text-base font-bold text-white">Activities for {selectedDate}</h3>

        {activities.length > 0 ? (
          <div className="space-y-3">
            {activities.map(act => (
              <div
                key={act.id}
                className="p-4 rounded-2xl bg-dark/70 border border-charcoal flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-gray-700 transition-colors"
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <p className="text-sm font-bold text-white">{act.activityName}</p>
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-primary/15 text-primary font-bold">
                      {act.activityType}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    {act.durationMinutes} mins {act.distanceKm ? `• ${act.distanceKm} km` : ''} &bull; Intensity: {act.intensity}
                  </p>
                  {act.notes && (
                    <p className="text-[11px] text-gray-500 italic mt-0.5">&ldquo;{act.notes}&rdquo;</p>
                  )}
                </div>

                <div className="flex items-center space-x-4 self-end sm:self-auto">
                  <div className="text-right">
                    <span className="text-sm font-black text-emerald-400">-{act.caloriesBurned} kcal</span>
                    <p className="text-[9px] text-gray-500">MET estimate</p>
                  </div>
                  <button
                    onClick={() => handleDelete(act.id)}
                    className="p-2 text-gray-500 hover:text-red-400 transition-colors"
                    title="Delete activity"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 space-y-2">
            <Activity className="w-10 h-10 text-gray-600 mx-auto" />
            <p className="text-sm font-semibold text-gray-300">No activities logged for this day.</p>
            <p className="text-xs text-gray-500">Click "Record Activity" to log a walk, run, or sport session.</p>
          </div>
        )}
      </div>

      {/* Record Activity Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="max-w-md w-full bg-charcoal border border-charcoal-light rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-charcoal pb-3">
              <h3 className="text-lg font-black text-white">Record Physical Activity</h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleLogActivity} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Activity Type</label>
                <select
                  value={form.activityType}
                  onChange={e => {
                    const sel = ACTIVITY_TYPES.find(a => a.id === e.target.value)
                    setForm({ ...form, activityType: e.target.value, activityName: sel ? sel.label : e.target.value })
                  }}
                  className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                >
                  {ACTIVITY_TYPES.map(a => (
                    <option key={a.id} value={a.id}>{a.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Title / Description</label>
                <input
                  type="text"
                  required
                  value={form.activityName}
                  onChange={e => setForm({ ...form, activityName: e.target.value })}
                  className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Duration (mins)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={form.durationMinutes}
                    onChange={e => setForm({ ...form, durationMinutes: parseInt(e.target.value) || 30 })}
                    className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Distance (km, opt)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={form.distanceKm || ''}
                    onChange={e => setForm({ ...form, distanceKm: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Intensity</label>
                <select
                  value={form.intensity}
                  onChange={e => setForm({ ...form, intensity: e.target.value })}
                  className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                >
                  <option value="LOW">Low (Casual pace)</option>
                  <option value="MODERATE">Moderate (Breathing harder, conversational)</option>
                  <option value="HIGH">High (Vigorous, sweat-inducing)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Notes</label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  placeholder="e.g. Felt energetic, stayed hydrated"
                  className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-charcoal flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-charcoal-light hover:bg-charcoal text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-md shadow-primary/20"
                >
                  Save Activity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
