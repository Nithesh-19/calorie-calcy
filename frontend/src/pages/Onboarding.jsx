import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import fitnessService from '../services/fitnessService'
import {
  Flame,
  User,
  Scale,
  Target,
  Utensils,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Activity,
  Droplets,
  Footprints,
  Sparkles
} from 'lucide-react'

export default function Onboarding() {
  const { user, updateUser } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)

  // Form State
  const [formData, setFormData] = useState({
    gender: 'MALE',
    dateOfBirth: '1998-05-15',
    heightCm: 175,
    currentWeightKg: 74,
    targetWeightKg: 70,
    bodyFatPercentage: 18,
    primaryGoal: 'FAT_LOSS',
    experienceLevel: 'INTERMEDIATE',
    activityLevel: 'MODERATELY_ACTIVE',
    workoutLocation: 'GYM',
    workoutDaysPerWeek: 4,
    dietaryPreference: 'NON_VEGETARIAN',
    foodAllergies: '',
    foodRestrictions: '',
    foodPreferences: 'Eggs, Chicken, Roti, Dal, Rice, Curd',
    dailyFoodBudget: 350
  })

  // Derived Preview calculations
  const [preview, setPreview] = useState(null)

  useEffect(() => {
    // Quick estimation for preview
    const calculatePreview = () => {
      const weight = parseFloat(formData.currentWeightKg) || 70
      const height = parseFloat(formData.heightCm) || 170
      const dob = new Date(formData.dateOfBirth || '1998-01-01')
      const age = new Date().getFullYear() - dob.getFullYear()
      const isFemale = formData.gender === 'FEMALE'

      // Mifflin-St Jeor
      let bmr = (10 * weight) + (6.25 * height) - (5 * age) + (isFemale ? -161 : 5)
      
      const multipliers = {
        SEDENTARY: 1.2,
        LIGHTLY_ACTIVE: 1.375,
        MODERATELY_ACTIVE: 1.55,
        VERY_ACTIVE: 1.725,
        EXTRA_ACTIVE: 1.9
      }
      const tdee = Math.round(bmr * (multipliers[formData.activityLevel] || 1.375))
      
      let targetCal = tdee
      if (formData.primaryGoal === 'FAT_LOSS') targetCal = tdee - 500
      if (formData.primaryGoal === 'MUSCLE_BUILDING') targetCal = tdee + 350
      if (formData.primaryGoal === 'STRENGTH') targetCal = tdee + 250
      if (formData.primaryGoal === 'ENDURANCE') targetCal = tdee + 200

      targetCal = Math.max(1200, targetCal)

      // Macros
      const protein = Math.round(weight * 2.0)
      const fat = Math.round((targetCal * 0.25) / 9)
      const carbs = Math.max(50, Math.round((targetCal - (protein * 4) - (fat * 9)) / 4))

      setPreview({
        bmr: Math.round(bmr),
        tdee,
        calories: targetCal,
        protein,
        carbs,
        fat,
        water: (weight * 0.035).toFixed(1),
        steps: 10000
      })
    }

    calculatePreview()
  }, [formData])

  const handleNext = () => {
    setStep(prev => Math.min(prev + 1, 4))
  }

  const handleBack = () => {
    setStep(prev => Math.max(prev - 1, 1))
  }

  const handleComplete = async () => {
    setLoading(true)
    try {
      await fitnessService.completeOnboarding({
        ...formData,
        dailyCalorieTarget: preview.calories,
        dailyProteinTarget: preview.protein,
        dailyCarbTarget: preview.carbs,
        dailyFatTarget: preview.fat,
        dailyWaterTarget: parseFloat(preview.water),
        dailyStepTarget: preview.steps
      })

      updateUser({ onboardingCompleted: true })
      addToast({ type: 'success', message: 'Fitness profile created successfully!' })
      navigate('/dashboard')
    } catch (err) {
      addToast({ type: 'error', message: err.message || 'Failed to complete onboarding' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark text-white py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-2xl w-full bg-charcoal/50 border border-charcoal-light/60 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-md">
        
        {/* Progress Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-md shadow-primary/30">
                <Flame className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm font-extrabold tracking-wider uppercase text-white">
                CALORIE<span className="text-primary">CALCY</span> ONBOARDING
              </span>
            </div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              Step {step} of 4
            </span>
          </div>

          {/* Step indicators */}
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map(s => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  s <= step ? 'bg-primary' : 'bg-charcoal'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Step 1: Body Measurements */}
        {step === 1 && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tight">Your Body Measurements</h2>
              <p className="text-xs text-gray-400 mt-1">Used to compute accurate BMR and calorie requirements.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Gender</label>
                <select
                  value={formData.gender}
                  onChange={e => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full px-4 py-2.5 bg-dark border border-charcoal-light rounded-xl text-white text-sm focus:border-primary focus:outline-none"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Date of Birth</label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={e => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="w-full px-4 py-2.5 bg-dark border border-charcoal-light rounded-xl text-white text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Height (cm)</label>
                <input
                  type="number"
                  value={formData.heightCm}
                  onChange={e => setFormData({ ...formData, heightCm: e.target.value })}
                  placeholder="175"
                  className="w-full px-4 py-2.5 bg-dark border border-charcoal-light rounded-xl text-white text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Current Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.currentWeightKg}
                  onChange={e => setFormData({ ...formData, currentWeightKg: e.target.value })}
                  placeholder="74"
                  className="w-full px-4 py-2.5 bg-dark border border-charcoal-light rounded-xl text-white text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Target Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.targetWeightKg}
                  onChange={e => setFormData({ ...formData, targetWeightKg: e.target.value })}
                  placeholder="70"
                  className="w-full px-4 py-2.5 bg-dark border border-charcoal-light rounded-xl text-white text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Body Fat % (Optional)</label>
                <input
                  type="number"
                  value={formData.bodyFatPercentage}
                  onChange={e => setFormData({ ...formData, bodyFatPercentage: e.target.value })}
                  placeholder="18"
                  className="w-full px-4 py-2.5 bg-dark border border-charcoal-light rounded-xl text-white text-sm focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Fitness Goals & Activity */}
        {step === 2 && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tight">Goals & Training Routine</h2>
              <p className="text-xs text-gray-400 mt-1">Tell us your primary fitness objective and workout setup.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Primary Fitness Goal</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'FAT_LOSS', label: 'Fat Loss', desc: '500 kcal deficit' },
                    { id: 'MUSCLE_BUILDING', label: 'Muscle Building', desc: 'Lean surplus' },
                    { id: 'WEIGHT_MAINTENANCE', label: 'Maintenance', desc: 'Maintain equilibrium' },
                    { id: 'STRENGTH', label: 'Strength', desc: 'Heavy compound power' },
                    { id: 'ENDURANCE', label: 'Endurance', desc: 'Cardio stamina' },
                    { id: 'GENERAL_FITNESS', label: 'General Fitness', desc: 'Overall health' }
                  ].map(g => (
                    <button
                      type="button"
                      key={g.id}
                      onClick={() => setFormData({ ...formData, primaryGoal: g.id })}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        formData.primaryGoal === g.id
                          ? 'border-primary bg-primary/10 text-white shadow-md shadow-primary/20'
                          : 'border-charcoal bg-dark/60 text-gray-400 hover:border-gray-600'
                      }`}
                    >
                      <p className="text-sm font-bold">{g.label}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">{g.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Activity Level</label>
                  <select
                    value={formData.activityLevel}
                    onChange={e => setFormData({ ...formData, activityLevel: e.target.value })}
                    className="w-full px-4 py-2.5 bg-dark border border-charcoal-light rounded-xl text-white text-sm focus:border-primary focus:outline-none"
                  >
                    <option value="SEDENTARY">Sedentary (Desk Job, little exercise)</option>
                    <option value="LIGHTLY_ACTIVE">Lightly Active (1-3 days/week)</option>
                    <option value="MODERATELY_ACTIVE">Moderately Active (3-5 days/week)</option>
                    <option value="VERY_ACTIVE">Very Active (6-7 days/week hard)</option>
                    <option value="EXTRA_ACTIVE">Extra Active (Athlete / Physical job)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Workout Location</label>
                  <select
                    value={formData.workoutLocation}
                    onChange={e => setFormData({ ...formData, workoutLocation: e.target.value })}
                    className="w-full px-4 py-2.5 bg-dark border border-charcoal-light rounded-xl text-white text-sm focus:border-primary focus:outline-none"
                  >
                    <option value="GYM">Commercial Gym</option>
                    <option value="HOME">Home Gym / Bodyweight</option>
                    <option value="OUTDOOR">Outdoor Park / Athletics</option>
                    <option value="ANY">Any / Flexible</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Diet & Food Preferences */}
        {step === 3 && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tight">Dietary Preferences</h2>
              <p className="text-xs text-gray-400 mt-1">We tailor our meal plans and substitutions to your food lifestyle.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Diet Style</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'NON_VEGETARIAN', label: 'Non-Vegetarian' },
                    { id: 'EGGETARIAN', label: 'Eggetarian' },
                    { id: 'VEGETARIAN', label: 'Vegetarian' },
                    { id: 'VEGAN', label: 'Vegan' }
                  ].map(d => (
                    <button
                      type="button"
                      key={d.id}
                      onClick={() => setFormData({ ...formData, dietaryPreference: d.id })}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        formData.dietaryPreference === d.id
                          ? 'border-primary bg-primary/10 text-white font-bold'
                          : 'border-charcoal bg-dark/60 text-gray-400 hover:border-gray-600'
                      }`}
                    >
                      <p className="text-xs">{d.label}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                  Food Preferences & Staples (e.g. Roti, Dal, Rice, Paneer, Chicken)
                </label>
                <input
                  type="text"
                  value={formData.foodPreferences}
                  onChange={e => setFormData({ ...formData, foodPreferences: e.target.value })}
                  placeholder="Eggs, Paneer, Chicken, Dal, Roti, Curd, Oatmeal"
                  className="w-full px-4 py-2.5 bg-dark border border-charcoal-light rounded-xl text-white text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                  Allergies or Restrictions (e.g. Peanuts, Dairy, Gluten)
                </label>
                <input
                  type="text"
                  value={formData.foodAllergies}
                  onChange={e => setFormData({ ...formData, foodAllergies: e.target.value })}
                  placeholder="None or specify allergies"
                  className="w-full px-4 py-2.5 bg-dark border border-charcoal-light rounded-xl text-white text-sm focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Calibrated Results Preview */}
        {step === 4 && preview && (
          <div className="space-y-6 animate-fadeIn">
            <div className="text-center space-y-1">
              <div className="inline-flex p-2.5 rounded-full bg-emerald-500/10 text-emerald-400 mb-1">
                <Sparkles className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black uppercase tracking-tight">Your Calibrated Daily Blueprint</h2>
              <p className="text-xs text-gray-400">Scientifically calibrated to achieve your {formData.primaryGoal.replace('_', ' ')} goal.</p>
            </div>

            {/* Target Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-4 rounded-2xl bg-dark/80 border border-primary/40 shadow-lg shadow-primary/10">
                <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Daily Calories</p>
                <p className="text-2xl font-black text-primary mt-1">{preview.calories}</p>
                <p className="text-[10px] text-gray-500">kcal / day</p>
              </div>

              <div className="p-4 rounded-2xl bg-dark/80 border border-charcoal">
                <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Protein Target</p>
                <p className="text-2xl font-black text-white mt-1">{preview.protein}g</p>
                <p className="text-[10px] text-gray-500">muscle repair</p>
              </div>

              <div className="p-4 rounded-2xl bg-dark/80 border border-charcoal">
                <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Carbohydrates</p>
                <p className="text-2xl font-black text-white mt-1">{preview.carbs}g</p>
                <p className="text-[10px] text-gray-500">workout energy</p>
              </div>

              <div className="p-4 rounded-2xl bg-dark/80 border border-charcoal">
                <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Healthy Fats</p>
                <p className="text-2xl font-black text-white mt-1">{preview.fat}g</p>
                <p className="text-[10px] text-gray-500">hormone support</p>
              </div>
            </div>

            {/* Metabolic Breakdown */}
            <div className="p-4 rounded-2xl bg-charcoal/40 border border-charcoal text-xs space-y-2">
              <div className="flex justify-between text-gray-300">
                <span>Basal Metabolic Rate (BMR):</span>
                <span className="font-bold text-white">{preview.bmr} kcal</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Total Daily Energy Expenditure (TDEE):</span>
                <span className="font-bold text-white">{preview.tdee} kcal</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Recommended Daily Hydration:</span>
                <span className="font-bold text-primary">{preview.water} Liters</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Daily Active Step Target:</span>
                <span className="font-bold text-white">10,000 steps</span>
              </div>
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="flex items-center justify-between pt-8 border-t border-charcoal mt-8">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="px-5 py-2.5 rounded-xl border border-charcoal text-gray-300 hover:text-white font-semibold text-xs transition-colors flex items-center space-x-1"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              <span>Back</span>
            </button>
          ) : <div />}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-lg shadow-primary/25 transition-all flex items-center space-x-1"
            >
              <span>Next Step</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={handleComplete}
              className="px-8 py-3 rounded-xl bg-gradient-to-r from-primary to-rose-600 hover:from-primary-dark hover:to-rose-700 text-white font-extrabold text-sm shadow-xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all flex items-center space-x-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Save & Enter Dashboard</span>
                  <CheckCircle2 className="w-5 h-5 ml-1" />
                </>
              )}
            </button>
          )}
        </div>

      </div>
    </div>
  )
}
