import { useState, useEffect } from 'react'
import { useToast } from '../contexts/ToastContext'
import fitnessService from '../services/fitnessService'
import {
  Dumbbell,
  Plus,
  Play,
  CheckCircle2,
  Trash2,
  Calendar,
  Clock,
  Sparkles,
  ChevronRight,
  Filter,
  Flame
} from 'lucide-react'

export default function WorkoutPlanner() {
  const { addToast } = useToast()
  const [workouts, setWorkouts] = useState([])
  const [exercises, setExercises] = useState([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  // Exercise library filter
  const [muscleFilter, setMuscleFilter] = useState('')
  const [libraryOpen, setLibraryOpen] = useState(false)

  // New Workout Modal
  const [newModalOpen, setNewModalOpen] = useState(false)
  const [customWorkout, setCustomWorkout] = useState({
    name: 'Custom Strength Session',
    type: 'STRENGTH',
    scheduledDate: new Date().toISOString().split('T')[0],
    durationMinutes: 45,
    notes: 'Focus on clean technique and progressive overload.',
    exercises: [
      { exerciseName: 'Barbell Bench Press', sets: 4, reps: 8, weightKg: 60, restSeconds: 90 },
      { exerciseName: 'Incline Dumbbell Press', sets: 3, reps: 10, weightKg: 20, restSeconds: 60 },
      { exerciseName: 'Push-ups', sets: 3, reps: 15, weightKg: 0, restSeconds: 45 },
    ]
  })

  const loadWorkouts = async () => {
    try {
      setLoading(true)
      const data = await fitnessService.getWorkouts()
      setWorkouts(data || [])
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to load workouts' })
    } finally {
      setLoading(false)
    }
  }

  const loadExercises = async () => {
    try {
      const data = await fitnessService.getExercises({ muscleGroup: muscleFilter || undefined })
      setExercises(data || [])
    } catch (ignored) {}
  }

  useEffect(() => {
    loadWorkouts()
    loadExercises()
  }, [])

  useEffect(() => {
    loadExercises()
  }, [muscleFilter])

  const handleGenerateRoutine = async (split) => {
    try {
      setGenerating(true)
      const w = await fitnessService.generateWorkout(split)
      addToast({ type: 'success', message: `${w.name} generated!` })
      await loadWorkouts()
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to generate workout' })
    } finally {
      setGenerating(false)
    }
  }

  const handleComplete = async (id) => {
    try {
      await fitnessService.completeWorkout(id)
      addToast({ type: 'success', message: 'Workout completed! Great job champion!' })
      await loadWorkouts()
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to complete workout' })
    }
  }

  const handleDelete = async (id) => {
    try {
      await fitnessService.deleteWorkout(id)
      addToast({ type: 'success', message: 'Workout deleted' })
      setWorkouts(workouts.filter(w => w.id !== id))
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to delete workout' })
    }
  }

  const handleCreateCustom = async (e) => {
    e.preventDefault()
    try {
      await fitnessService.createWorkout(customWorkout)
      addToast({ type: 'success', message: 'Custom workout scheduled!' })
      setNewModalOpen(false)
      await loadWorkouts()
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to create workout' })
    }
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-charcoal/40 border border-charcoal-light/60 p-6 rounded-3xl backdrop-blur-md">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center">
            <Dumbbell className="w-7 h-7 text-primary mr-2" />
            Workout Planner & Exercise Library
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Structure progressive strength routines, log sets & reps, and explore full exercise directory
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setLibraryOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-charcoal hover:bg-charcoal-light border border-charcoal text-white font-semibold text-xs transition-colors"
          >
            Exercise Library
          </button>
          <button
            onClick={() => setNewModalOpen(true)}
            className="px-5 py-2.5 rounded-2xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-lg shadow-primary/20 transition-all flex items-center space-x-1"
          >
            <Plus className="w-4 h-4 mr-1" />
            <span>Custom Workout</span>
          </button>
        </div>
      </div>

      {/* Routine Quick Generators Ribbon */}
      <div className="space-y-3">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
          Quick Routine Generator (Push / Pull / Legs):
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => handleGenerateRoutine('PUSH')}
            disabled={generating}
            className="p-4 rounded-2xl bg-charcoal/50 border border-charcoal hover:border-primary/50 text-left transition-all group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-white group-hover:text-primary transition-colors">Push Day</span>
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <p className="text-[10px] text-gray-400 mt-1">Chest, Shoulders & Triceps</p>
          </button>

          <button
            onClick={() => handleGenerateRoutine('PULL')}
            disabled={generating}
            className="p-4 rounded-2xl bg-charcoal/50 border border-charcoal hover:border-primary/50 text-left transition-all group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-white group-hover:text-primary transition-colors">Pull Day</span>
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <p className="text-[10px] text-gray-400 mt-1">Back, Lats & Biceps</p>
          </button>

          <button
            onClick={() => handleGenerateRoutine('LEGS')}
            disabled={generating}
            className="p-4 rounded-2xl bg-charcoal/50 border border-charcoal hover:border-primary/50 text-left transition-all group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-white group-hover:text-primary transition-colors">Leg Day</span>
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <p className="text-[10px] text-gray-400 mt-1">Quads, Hamstrings & Glutes</p>
          </button>

          <button
            onClick={() => handleGenerateRoutine('FULL_BODY')}
            disabled={generating}
            className="p-4 rounded-2xl bg-charcoal/50 border border-charcoal hover:border-primary/50 text-left transition-all group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-white group-hover:text-primary transition-colors">Full Body</span>
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <p className="text-[10px] text-gray-400 mt-1">Compound Power & Core</p>
          </button>
        </div>
      </div>

      {/* Scheduled Workouts List */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center">
          <Calendar className="w-5 h-5 text-primary mr-2" />
          Your Scheduled Workouts
        </h3>

        {workouts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workouts.map(w => (
              <div
                key={w.id}
                className={`p-6 rounded-3xl border transition-all flex flex-col justify-between space-y-4 shadow-xl ${
                  w.completed
                    ? 'bg-charcoal/30 border-emerald-500/40'
                    : 'bg-charcoal/50 border-charcoal hover:border-gray-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-extrabold uppercase tracking-wider text-primary text-[10px]">
                      {w.type}
                    </span>
                    <span className="text-gray-400 font-semibold">{w.scheduledDate}</span>
                  </div>

                  <h4 className="text-lg font-black text-white">{w.name}</h4>
                  <p className="text-xs text-gray-400 mt-0.5">{w.durationMinutes} mins &bull; {w.exercises?.length || 0} exercises planned</p>

                  {/* Exercises list */}
                  {w.exercises && w.exercises.length > 0 && (
                    <div className="mt-4 space-y-2 border-t border-charcoal pt-3">
                      {w.exercises.map((ex, i) => (
                        <div key={i} className="flex items-center justify-between text-xs text-gray-300">
                          <span className="font-medium text-white truncate max-w-[180px]">{ex.exerciseName}</span>
                          <span className="text-gray-400 text-[11px]">
                            {ex.sets} sets &times; {ex.reps} reps {ex.weightKg > 0 && `@ ${ex.weightKg}kg`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-charcoal flex items-center justify-between">
                  {w.completed ? (
                    <span className="flex items-center text-xs font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-xl">
                      <CheckCircle2 className="w-4 h-4 mr-1.5" /> Completed
                    </span>
                  ) : (
                    <button
                      onClick={() => handleComplete(w.id)}
                      className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-md shadow-primary/25 transition-all flex items-center space-x-1"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-1" />
                      <span>Complete Session</span>
                    </button>
                  )}

                  <button
                    onClick={() => handleDelete(w.id)}
                    className="p-2 text-gray-500 hover:text-red-400 transition-colors"
                    title="Delete workout"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center rounded-3xl bg-charcoal/30 border border-charcoal space-y-3">
            <Dumbbell className="w-12 h-12 text-gray-600 mx-auto" />
            <p className="text-sm font-semibold text-gray-300">No workouts scheduled.</p>
            <p className="text-xs text-gray-500">Pick a quick routine above or create a custom workout.</p>
          </div>
        )}
      </div>

      {/* Exercise Library Modal */}
      {libraryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="max-w-2xl w-full bg-charcoal border border-charcoal-light rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-charcoal pb-4">
              <div>
                <h3 className="text-lg font-black text-white">Exercise Directory</h3>
                <p className="text-xs text-gray-400">Biomechanically sound exercise instructions</p>
              </div>
              <button onClick={() => setLibraryOpen(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            {/* Muscle Filter Tabs */}
            <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 custom-scrollbar">
              {['', 'CHEST', 'BACK', 'SHOULDERS', 'ARMS', 'LEGS', 'CORE'].map(m => (
                <button
                  key={m}
                  onClick={() => setMuscleFilter(m)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                    muscleFilter === m ? 'bg-primary text-white' : 'bg-dark text-gray-400 hover:text-white'
                  }`}
                >
                  {m ? m : 'All Muscles'}
                </button>
              ))}
            </div>

            {/* Exercise cards list */}
            <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-1">
              {exercises.map(ex => (
                <div key={ex.id} className="p-4 rounded-2xl bg-dark/80 border border-charcoal space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-white">{ex.name}</h4>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded">
                      {ex.muscleGroup}
                    </span>
                  </div>
                  <p className="text-xs text-gray-300 leading-relaxed">{ex.instructions}</p>
                  <p className="text-[10px] text-gray-500">Equipment: {ex.equipment} &bull; Difficulty: {ex.difficulty}</p>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-charcoal flex justify-end">
              <button
                onClick={() => setLibraryOpen(false)}
                className="px-4 py-2 rounded-xl bg-charcoal-light hover:bg-charcoal text-white text-xs font-semibold"
              >
                Close Library
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Custom Workout Modal */}
      {newModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="max-w-md w-full bg-charcoal border border-charcoal-light rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-charcoal pb-3">
              <h3 className="text-lg font-black text-white">Create Custom Workout</h3>
              <button onClick={() => setNewModalOpen(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateCustom} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Workout Name</label>
                <input
                  type="text"
                  required
                  value={customWorkout.name}
                  onChange={e => setCustomWorkout({ ...customWorkout, name: e.target.value })}
                  className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={customWorkout.scheduledDate}
                    onChange={e => setCustomWorkout({ ...customWorkout, scheduledDate: e.target.value })}
                    className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Duration (mins)</label>
                  <input
                    type="number"
                    value={customWorkout.durationMinutes}
                    onChange={e => setCustomWorkout({ ...customWorkout, durationMinutes: parseInt(e.target.value) || 45 })}
                    className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Session Notes</label>
                <input
                  type="text"
                  value={customWorkout.notes}
                  onChange={e => setCustomWorkout({ ...customWorkout, notes: e.target.value })}
                  placeholder="e.g. Focus on chest contraction"
                  className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-charcoal flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setNewModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-charcoal-light hover:bg-charcoal text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-md shadow-primary/20"
                >
                  Save Routine
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
