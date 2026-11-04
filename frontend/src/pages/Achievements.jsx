import { useState, useEffect } from 'react'
import fitnessService from '../services/fitnessService'
import {
  Trophy,
  Dumbbell,
  Flame,
  Utensils,
  Droplets,
  Footprints,
  Lock,
  CheckCircle2,
  Sparkles,
  Award
} from 'lucide-react'

export default function Achievements() {
  const [achievements, setAchievements] = useState([])
  const [loading, setLoading] = useState(true)

  const iconMap = {
    Dumbbell: Dumbbell,
    Flame: Flame,
    Utensils: Utensils,
    Droplets: Droplets,
    Footprints: Footprints,
    Trophy: Trophy
  }

  const loadAchievements = async () => {
    try {
      setLoading(true)
      const data = await fitnessService.getAchievements()
      setAchievements(data || [])
    } catch (ignored) {
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAchievements()
  }, [])

  const unlockedCount = achievements.filter(a => a.unlocked).length

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-charcoal/40 border border-charcoal-light/60 p-6 rounded-3xl backdrop-blur-md">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center">
            <Trophy className="w-7 h-7 text-amber-400 mr-2" />
            Milestones & Achievements
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Reward steady consistency, progressive training, and healthy daily lifestyle adherence
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-dark/80 px-4 py-2.5 rounded-2xl border border-charcoal">
          <Award className="w-5 h-5 text-amber-400" />
          <span className="text-sm font-black text-white">
            {unlockedCount} / {achievements.length} Unlocked
          </span>
        </div>
      </div>

      {/* Motivational Quote Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-primary/10 via-charcoal/40 to-charcoal/40 border border-primary/30 flex items-center space-x-4">
        <div className="w-12 h-12 rounded-2xl bg-primary/20 border border-primary/40 flex items-center justify-center text-primary flex-shrink-0">
          <Flame className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <p className="text-sm font-bold text-white italic">
            &ldquo;We don't rise to the level of our expectations, we fall to the level of our training and daily habits.&rdquo;
          </p>
          <p className="text-[11px] text-gray-400 mt-1">&mdash; Archilochus</p>
        </div>
      </div>

      {/* Achievements Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {achievements.map((ach) => {
          const Icon = iconMap[ach.iconName] || Trophy

          return (
            <div
              key={ach.id}
              className={`p-6 rounded-3xl border transition-all flex flex-col justify-between space-y-4 shadow-xl ${
                ach.unlocked
                  ? 'bg-charcoal/60 border-amber-500/40 shadow-amber-500/5'
                  : 'bg-dark/60 border-charcoal opacity-60'
              }`}
            >
              <div className="flex items-start justify-between">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                    ach.unlocked
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      : 'bg-charcoal text-gray-500'
                  }`}
                >
                  <Icon className="w-6 h-6" />
                </div>

                {ach.unlocked ? (
                  <span className="flex items-center text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full">
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Unlocked
                  </span>
                ) : (
                  <span className="flex items-center text-[10px] font-bold uppercase tracking-wider text-gray-500 bg-charcoal px-2.5 py-1 rounded-full">
                    <Lock className="w-3 h-3 mr-1" /> Locked
                  </span>
                )}
              </div>

              <div>
                <h4 className="text-base font-bold text-white">{ach.name}</h4>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">{ach.description}</p>
              </div>

              <div className="pt-3 border-t border-charcoal/60 text-[10px] text-gray-500 flex items-center justify-between">
                <span className="uppercase tracking-widest">{ach.category}</span>
                {ach.unlocked && ach.unlockedAt && (
                  <span>Unlocked {new Date(ach.unlockedAt).toLocaleDateString()}</span>
                )}
              </div>
            </div>
          )
        })}
      </div>

    </div>
  )
}
