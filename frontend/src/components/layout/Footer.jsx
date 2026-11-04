import { Link } from 'react-router-dom'
import { Flame, Heart, Shield, Award, Dumbbell } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="w-full bg-dark border-t border-charcoal/60 text-gray-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1: Brand */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Flame className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-extrabold tracking-wider text-white">
                CALORIE<span className="text-primary ml-1">CALCY</span>
              </span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Your intelligent, science-grounded fitness companion. Accurate calorie tracking, customized Indian & global diet plans, strength workouts, and 24/7 AI coaching.
            </p>
            <div className="flex items-center space-x-2 text-xs text-gray-500">
              <Dumbbell className="w-4 h-4 text-primary" />
              <span>Built for Champions</span>
            </div>
          </div>

          {/* Col 2: Features */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">Features</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/food-tracker" className="hover:text-white transition-colors">Food & Calorie Tracker</Link></li>
              <li><Link to="/diet-plans" className="hover:text-white transition-colors">Strict & Flexible Diet Plans</Link></li>
              <li><Link to="/workouts" className="hover:text-white transition-colors">Workout Planner & Exercises</Link></li>
              <li><Link to="/activities" className="hover:text-white transition-colors">MET Activity Energy Burn</Link></li>
              <li><Link to="/ai-coach" className="hover:text-white transition-colors">CALCY AI Coach with Search</Link></li>
            </ul>
          </div>

          {/* Col 3: Calculators */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">Calculators</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/calculators" className="hover:text-white transition-colors">BMI & Body Composition</Link></li>
              <li><Link to="/calculators" className="hover:text-white transition-colors">Mifflin-St Jeor BMR Calculator</Link></li>
              <li><Link to="/calculators" className="hover:text-white transition-colors">TDEE Energy Expenditure</Link></li>
              <li><Link to="/calculators" className="hover:text-white transition-colors">Daily Calorie Target</Link></li>
              <li><Link to="/calculators" className="hover:text-white transition-colors">Protein & Macro Targets</Link></li>
            </ul>
          </div>

          {/* Col 4: Legal & Safety */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">Health & Safety</h4>
            <div className="p-3 rounded-lg bg-charcoal/40 border border-charcoal text-[11px] leading-relaxed text-gray-400 mb-3">
              <Shield className="w-4 h-4 text-amber-400 mb-1" />
              Information provided is for fitness training and dietary estimation purposes only. Never intended to replace qualified clinical medical diagnosis.
            </div>
            <p className="text-[11px] text-gray-500">
              &copy; {new Date().getFullYear()} CALORIE CALCY. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
