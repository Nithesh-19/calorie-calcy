import { useState } from 'react'
import {
  Calculator,
  Scale,
  Flame,
  Zap,
  Activity,
  Heart,
  Info,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'

export default function Calculators() {
  const [activeTab, setActiveTab] = useState('BMI')

  // Common input state
  const [inputs, setInputs] = useState({
    weightKg: 74,
    heightCm: 175,
    age: 26,
    gender: 'MALE',
    activityLevel: 'MODERATELY_ACTIVE',
    fitnessGoal: 'FAT_LOSS',
    waistCm: 82,
    neckCm: 38,
    hipCm: 96
  })

  // 1. BMI Calculation
  const heightM = inputs.heightCm / 100
  const bmi = (inputs.weightKg / (heightM * heightM)).toFixed(1)
  const getBmiCategory = (val) => {
    if (val < 18.5) return { label: 'Underweight', color: 'text-blue-400' }
    if (val < 24.9) return { label: 'Normal weight', color: 'text-emerald-400' }
    if (val < 29.9) return { label: 'Overweight', color: 'text-amber-400' }
    return { label: 'Obese', color: 'text-red-400' }
  }
  const bmiCat = getBmiCategory(parseFloat(bmi))

  // 2. BMR (Mifflin-St Jeor)
  const bmr = Math.round(
    inputs.gender === 'FEMALE'
      ? (10 * inputs.weightKg) + (6.25 * inputs.heightCm) - (5 * inputs.age) - 161
      : (10 * inputs.weightKg) + (6.25 * inputs.heightCm) - (5 * inputs.age) + 5
  )

  // 3. TDEE
  const multipliers = {
    SEDENTARY: 1.2,
    LIGHTLY_ACTIVE: 1.375,
    MODERATELY_ACTIVE: 1.55,
    VERY_ACTIVE: 1.725,
    EXTRA_ACTIVE: 1.9
  }
  const tdee = Math.round(bmr * (multipliers[inputs.activityLevel] || 1.375))

  // 4. Target Calories
  let targetCal = tdee
  if (inputs.fitnessGoal === 'FAT_LOSS') targetCal = tdee - 500
  if (inputs.fitnessGoal === 'MUSCLE_BUILDING') targetCal = tdee + 350
  if (inputs.fitnessGoal === 'STRENGTH') targetCal = tdee + 250
  if (inputs.fitnessGoal === 'ENDURANCE') targetCal = tdee + 200
  targetCal = Math.max(1200, targetCal)

  // 5. Protein, Carbs, Fat
  const proteinGrams = Math.round(inputs.weightKg * (inputs.fitnessGoal === 'FAT_LOSS' ? 2.2 : 2.0))
  const fatGrams = Math.round((targetCal * 0.25) / 9)
  const carbGrams = Math.max(50, Math.round((targetCal - (proteinGrams * 4) - (fatGrams * 9)) / 4))

  // 8. Body Fat % (US Navy Method)
  // Men: 495 / (1.0324 - 0.19077 * log10(waist - neck) + 0.15456 * log10(height)) - 450
  // Women: 495 / (1.29579 - 0.35004 * log10(waist + hip - neck) + 0.22100 * log10(height)) - 450
  let bodyFatEst = 18.0
  try {
    if (inputs.gender === 'MALE' && inputs.waistCm > inputs.neckCm) {
      bodyFatEst = (495 / (1.0324 - 0.19077 * Math.log10(inputs.waistCm - inputs.neckCm) + 0.15456 * Math.log10(inputs.heightCm)) - 450).toFixed(1)
    } else if (inputs.gender === 'FEMALE') {
      bodyFatEst = (495 / (1.29579 - 0.35004 * Math.log10(inputs.waistCm + inputs.hipCm - inputs.neckCm) + 0.22100 * Math.log10(inputs.heightCm)) - 450).toFixed(1)
    }
  } catch (ignored) {}

  const tabs = [
    { id: 'BMI', label: '1. BMI' },
    { id: 'BMR', label: '2. BMR' },
    { id: 'TDEE', label: '3. TDEE' },
    { id: 'CALORIES', label: '4. Calorie Target' },
    { id: 'MACROS', label: '5-7. Macros' },
    { id: 'BODY_FAT', label: '8. Body Fat' },
  ]

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      
      {/* Header Banner */}
      <div className="bg-charcoal/40 border border-charcoal-light/60 p-6 rounded-3xl backdrop-blur-md">
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center">
          <Calculator className="w-7 h-7 text-primary mr-2" />
          Fitness & Metabolic Calculators
        </h1>
        <p className="text-xs text-gray-400 mt-1">
          Documented scientific formulas for BMI, Mifflin-St Jeor BMR, TDEE, macros & body composition
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 custom-scrollbar">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === t.id
                ? 'bg-primary text-white shadow-lg shadow-primary/25'
                : 'bg-charcoal/50 text-gray-400 hover:text-white border border-charcoal'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Interactive Calculator Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left: Input Form Parameters */}
        <div className="p-6 rounded-3xl bg-charcoal/40 border border-charcoal-light/60 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-primary">Your Input Metrics</h3>

          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Gender</label>
              <select
                value={inputs.gender}
                onChange={e => setInputs({ ...inputs, gender: e.target.value })}
                className="w-full px-3 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Weight (kg)</label>
                <input
                  type="number"
                  value={inputs.weightKg}
                  onChange={e => setInputs({ ...inputs, weightKg: parseFloat(e.target.value) || 70 })}
                  className="w-full px-3 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Height (cm)</label>
                <input
                  type="number"
                  value={inputs.heightCm}
                  onChange={e => setInputs({ ...inputs, heightCm: parseFloat(e.target.value) || 170 })}
                  className="w-full px-3 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Age</label>
                <input
                  type="number"
                  value={inputs.age}
                  onChange={e => setInputs({ ...inputs, age: parseInt(e.target.value) || 25 })}
                  className="w-full px-3 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Fitness Goal</label>
                <select
                  value={inputs.fitnessGoal}
                  onChange={e => setInputs({ ...inputs, fitnessGoal: e.target.value })}
                  className="w-full px-3 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                >
                  <option value="FAT_LOSS">Fat Loss (-500)</option>
                  <option value="MUSCLE_BUILDING">Muscle Gain (+350)</option>
                  <option value="WEIGHT_MAINTENANCE">Maintenance (0)</option>
                  <option value="STRENGTH">Strength (+250)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Activity Level</label>
              <select
                value={inputs.activityLevel}
                onChange={e => setInputs({ ...inputs, activityLevel: e.target.value })}
                className="w-full px-3 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
              >
                <option value="SEDENTARY">Sedentary (1.2)</option>
                <option value="LIGHTLY_ACTIVE">Lightly Active (1.375)</option>
                <option value="MODERATELY_ACTIVE">Moderately Active (1.55)</option>
                <option value="VERY_ACTIVE">Very Active (1.725)</option>
                <option value="EXTRA_ACTIVE">Extra Active (1.9)</option>
              </select>
            </div>

            {/* Circumferences for US Navy Body Fat */}
            {activeTab === 'BODY_FAT' && (
              <div className="pt-2 border-t border-charcoal space-y-2">
                <p className="text-[10px] text-gray-400 font-bold uppercase">Circumferences (cm):</p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-gray-500">Waist (at navel)</label>
                    <input
                      type="number"
                      value={inputs.waistCm}
                      onChange={e => setInputs({ ...inputs, waistCm: parseFloat(e.target.value) || 80 })}
                      className="w-full px-2.5 py-1.5 bg-dark border border-charcoal rounded-lg text-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500">Neck (narrowest)</label>
                    <input
                      type="number"
                      value={inputs.neckCm}
                      onChange={e => setInputs({ ...inputs, neckCm: parseFloat(e.target.value) || 38 })}
                      className="w-full px-2.5 py-1.5 bg-dark border border-charcoal rounded-lg text-white text-xs"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Results Display & Scientific Limitations */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Active Tab Result Card */}
          <div className="p-8 rounded-3xl bg-charcoal/50 border border-charcoal-light/60 shadow-2xl space-y-4 text-center sm:text-left">
            {activeTab === 'BMI' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-charcoal pb-4">
                  <div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Body Mass Index</span>
                    <h2 className="text-4xl font-black text-white mt-1">{bmi} <span className="text-sm font-semibold text-gray-400">kg/m²</span></h2>
                  </div>
                  <span className={`text-lg font-black ${bmiCat.color}`}>{bmiCat.label}</span>
                </div>
                <div className="text-xs text-gray-300 space-y-2 leading-relaxed">
                  <p><strong>Formula:</strong> BMI = Weight (kg) &divide; (Height (m))²</p>
                  <p><strong>Clinical Limitation:</strong> BMI is a statistical population screening tool. It does not differentiate between lean skeletal muscle mass and adipose tissue. Well-muscled athletes may register as "overweight" while possessing healthy low body fat.</p>
                </div>
              </div>
            )}

            {activeTab === 'BMR' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-charcoal pb-4">
                  <div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Mifflin-St Jeor BMR</span>
                    <h2 className="text-4xl font-black text-primary mt-1">{bmr} <span className="text-sm font-semibold text-gray-400">kcal / day</span></h2>
                  </div>
                  <span className="text-xs text-gray-400">Resting Metabolic Rate</span>
                </div>
                <div className="text-xs text-gray-300 space-y-2 leading-relaxed">
                  <p><strong>Formula (Men):</strong> BMR = (10 &times; weight) + (6.25 &times; height) &minus; (5 &times; age) + 5</p>
                  <p><strong>Formula (Women):</strong> BMR = (10 &times; weight) + (6.25 &times; height) &minus; (5 &times; age) &minus; 161</p>
                  <p><strong>Meaning:</strong> This represents the baseline energy your vital organs (heart, brain, kidneys, liver) consume at complete rest in a neutral temperature environment.</p>
                </div>
              </div>
            )}

            {activeTab === 'TDEE' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-charcoal pb-4">
                  <div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total Daily Energy Expenditure</span>
                    <h2 className="text-4xl font-black text-emerald-400 mt-1">{tdee} <span className="text-sm font-semibold text-gray-400">kcal / day</span></h2>
                  </div>
                  <span className="text-xs text-gray-400">Maintenance Calories</span>
                </div>
                <div className="text-xs text-gray-300 space-y-2 leading-relaxed">
                  <p><strong>Formula:</strong> TDEE = BMR &times; Physical Activity Multiplier ({multipliers[inputs.activityLevel]})</p>
                  <p><strong>Meaning:</strong> This is the exact number of calories required to maintain your current body weight at your present activity frequency. Eating less than TDEE yields fat loss; eating more yields mass gain.</p>
                </div>
              </div>
            )}

            {activeTab === 'CALORIES' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-charcoal pb-4">
                  <div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Recommended Daily Calorie Target</span>
                    <h2 className="text-4xl font-black text-primary mt-1">{targetCal} <span className="text-sm font-semibold text-gray-400">kcal</span></h2>
                  </div>
                  <span className="text-xs text-primary font-bold uppercase">{inputs.fitnessGoal.replace('_', ' ')}</span>
                </div>
                <div className="text-xs text-gray-300 space-y-2 leading-relaxed">
                  <p><strong>Target Strategy:</strong> {inputs.fitnessGoal === 'FAT_LOSS' ? 'Moderate 500 kcal deficit under TDEE (~0.5kg/week fat loss)' : inputs.fitnessGoal === 'MUSCLE_BUILDING' ? 'Controlled 350 kcal surplus over TDEE to fuel hypertrophy' : 'Equilibrium maintenance calories'}.</p>
                  <p><strong>Safety Note:</strong> We enforce a strict metabolic floor of at least 1,200 kcal/day to ensure sufficient micronutrient intake and prevent hormonal down-regulation.</p>
                </div>
              </div>
            )}

            {activeTab === 'MACROS' && (
              <div className="space-y-4">
                <div className="border-b border-charcoal pb-4">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Macronutrient Distribution</span>
                  <div className="grid grid-cols-3 gap-3 mt-3 text-center">
                    <div className="p-3 bg-dark/80 rounded-2xl border border-charcoal">
                      <p className="text-[10px] text-gray-400 font-bold uppercase">Protein (4 kcal/g)</p>
                      <p className="text-2xl font-black text-blue-400 mt-0.5">{proteinGrams}g</p>
                    </div>
                    <div className="p-3 bg-dark/80 rounded-2xl border border-charcoal">
                      <p className="text-[10px] text-gray-400 font-bold uppercase">Carbs (4 kcal/g)</p>
                      <p className="text-2xl font-black text-amber-400 mt-0.5">{carbGrams}g</p>
                    </div>
                    <div className="p-3 bg-dark/80 rounded-2xl border border-charcoal">
                      <p className="text-[10px] text-gray-400 font-bold uppercase">Fats (9 kcal/g)</p>
                      <p className="text-2xl font-black text-rose-400 mt-0.5">{fatGrams}g</p>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-gray-300 space-y-1.5 leading-relaxed">
                  <p>&bull; <strong>Protein:</strong> Set at 2.0-2.2g per kg of total bodyweight to preserve lean skeletal mass.</p>
                  <p>&bull; <strong>Healthy Fats:</strong> Set at ~25% of total calorie intake for testosterone and endocrine balance.</p>
                  <p>&bull; <strong>Carbohydrates:</strong> Fills remaining energy budget for high-intensity muscular glycogen storage.</p>
                </div>
              </div>
            )}

            {activeTab === 'BODY_FAT' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-charcoal pb-4">
                  <div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">US Navy Body Fat Estimate</span>
                    <h2 className="text-4xl font-black text-amber-400 mt-1">{bodyFatEst}%</h2>
                  </div>
                  <span className="text-xs text-gray-400">Circumference-based method</span>
                </div>
                <div className="text-xs text-gray-300 space-y-2 leading-relaxed">
                  <p><strong>Methodology:</strong> Calculated using the U.S. Navy circumference method combining height, neck, and waist measurements.</p>
                  <p><strong>Note:</strong> While DEXA scans and hydrostatic weighing provide laboratory-grade accuracy, circumference modeling offers a consistent progress metric when measured under identical conditions (e.g. morning, fasted).</p>
                </div>
              </div>
            )}
          </div>

          {/* Educational Disclaimer Banner */}
          <div className="p-4 rounded-2xl bg-charcoal/30 border border-charcoal text-gray-400 text-xs flex items-start space-x-3">
            <Info className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              These fitness calculators provide scientific estimates based on peer-reviewed anthropometric models. They do not constitute medical advice or clinical diagnosis.
            </p>
          </div>
        </div>
      </div>

    </div>
  )
}
