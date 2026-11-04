import { Link } from 'react-router-dom'
import {
  Flame,
  ArrowRight,
  Sparkles,
  UtensilsCrossed,
  Dumbbell,
  Bot,
  TrendingUp,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Salad,
  Activity,
  Droplets,
  ChevronDown
} from 'lucide-react'
import { useState } from 'react'

export default function Landing() {
  const [activeFaq, setActiveFaq] = useState(null)

  const faqs = [
    {
      q: "How does CALORIE CALCY calculate my daily calorie target?",
      a: "We use the scientifically validated Mifflin-St Jeor equation to compute your Basal Metabolic Rate (BMR) from your age, gender, height, and current weight, multiply by your Activity Factor to determine your Total Daily Energy Expenditure (TDEE), and calibrate a safe surplus or deficit aligned with your fitness goal."
    },
    {
      q: "Does CALORIE CALCY support Indian diets and regional foods?",
      a: "Yes! Our nutrition database includes comprehensive Indian staples: rotis, yellow dal, paneer bhurji, chicken curry, idli, sambhar, dosas, chana masala, khichdi, and curd with pre-calibrated macros and portion sizes."
    },
    {
      q: "What happens if I exceed my daily calorie target?",
      a: "Our Calorie Overload system immediately evaluates the difference and offers healthy, non-punitive physical activity options (like brisk walking or light cycling) with estimated MET-based energy burns. We never promote extreme workouts or starvation."
    },
    {
      q: "How does CALCY AI Coach work?",
      a: "CALCY AI integrates Google Gemini API with access to real-time search grounding and your authenticated fitness context (goals, weight, logged meals, completed workouts). It answers training questions, recommends meal swaps, and explains fitness concepts with source links."
    },
    {
      q: "Is my personal data private and secure?",
      a: "Absolutely. All user records, food history, and conversations are tied strictly to your authenticated JWT session. We offer full GDPR-compliant data export and one-click account deletion in your Settings."
    }
  ]

  return (
    <div className="w-full overflow-hidden">
      
      {/* 1. Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-20 bg-gradient-to-b from-dark via-charcoal/30 to-dark">
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/15 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-8">
          
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-primary text-xs font-bold tracking-widest uppercase animate-pulse">
            <Flame className="w-4 h-4 text-primary" />
            <span>AI-POWERED FITNESS & HEALTH PLATFORM</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white uppercase leading-none">
            BUILD YOUR BODY. <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-primary to-rose-600">
              OWN YOUR JOURNEY.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="max-w-2xl mx-auto text-lg sm:text-xl text-gray-300 font-normal leading-relaxed">
            The intelligent fitness platform that transforms your goals into daily progress.
            Precision calorie tracking, customized Indian & global diet plans, strength workouts, and our 24/7 AI coach.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-base shadow-xl shadow-primary/30 hover:shadow-primary/50 hover:scale-105 active:scale-95 transition-all flex items-center justify-center space-x-2"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-5 h-5" />
            </Link>

            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-charcoal hover:bg-charcoal-light border border-charcoal-light text-white font-semibold text-base transition-colors"
            >
              Member Sign In
            </Link>
          </div>

          {/* Metrics ribbon */}
          <div className="pt-12 grid grid-cols-2 sm:grid-cols-4 gap-6 border-t border-charcoal/50 text-center">
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold text-white">100%</p>
              <p className="text-xs text-gray-400 uppercase tracking-wider mt-1">Science Grounded</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold text-primary">2,500+</p>
              <p className="text-xs text-gray-400 uppercase tracking-wider mt-1">Foods & Indian Meals</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold text-white">24/7</p>
              <p className="text-xs text-gray-400 uppercase tracking-wider mt-1">CALCY AI Coach</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold text-primary">0</p>
              <p className="text-xs text-gray-400 uppercase tracking-wider mt-1">Gimmicks or Fads</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Feature Showcase */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <h2 className="text-xs font-bold text-primary tracking-widest uppercase">Everything You Need To Win</h2>
          <h3 className="text-3xl sm:text-4xl font-black text-white">Engineered For Peak Physical Performance</h3>
          <p className="text-gray-400 text-sm">
            CALORIE CALCY eliminates guesswork. From macronutrient ratios to recovery duration, every feature is tailored to your unique biology.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Card 1 */}
          <div className="p-8 rounded-2xl bg-charcoal/40 border border-charcoal hover:border-primary/50 transition-all hover:-translate-y-1 group">
            <div className="w-12 h-12 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
              <UtensilsCrossed className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold text-white mb-3">Smart Food & Calorie Tracker</h4>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Log Breakfast, Lunch, Dinner, and Snacks. Search hundreds of standard and authentic Indian dishes with automated macro calculation and favorite meals.
            </p>
            <div className="text-xs font-semibold text-primary flex items-center space-x-1">
              <span>Automatic Macro Breakdown</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-8 rounded-2xl bg-charcoal/40 border border-charcoal hover:border-primary/50 transition-all hover:-translate-y-1 group">
            <div className="w-12 h-12 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
              <Salad className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold text-white mb-3">Strict & Flexible Diet Plans</h4>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Choose between disciplined time-slotted meal schedules or flexible options with simple substitutions for paneer, eggs, chicken, and dal.
            </p>
            <div className="text-xs font-semibold text-primary flex items-center space-x-1">
              <span>7 & 30-Day Automated Generation</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="p-8 rounded-2xl bg-charcoal/40 border border-charcoal hover:border-primary/50 transition-all hover:-translate-y-1 group">
            <div className="w-12 h-12 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
              <Bot className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold text-white mb-3">CALCY AI Coach + Google Search</h4>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Get 24/7 personalized answers grounded in external fitness research. Understand your plateau, optimize meal timings, and maintain motivation.
            </p>
            <div className="text-xs font-semibold text-primary flex items-center space-x-1">
              <span>Grounding Sources & Citations</span>
            </div>
          </div>

          {/* Card 4 */}
          <div className="p-8 rounded-2xl bg-charcoal/40 border border-charcoal hover:border-primary/50 transition-all hover:-translate-y-1 group">
            <div className="w-12 h-12 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
              <Dumbbell className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold text-white mb-3">Workout Planner & Exercise Library</h4>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Access Push/Pull/Legs and Upper/Lower split templates. Log weights, sets, and reps with built-in rest intervals and exercise guidelines.
            </p>
            <div className="text-xs font-semibold text-primary flex items-center space-x-1">
              <span>Progressive Overload Tracking</span>
            </div>
          </div>

          {/* Card 5 */}
          <div className="p-8 rounded-2xl bg-charcoal/40 border border-charcoal hover:border-primary/50 transition-all hover:-translate-y-1 group">
            <div className="w-12 h-12 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
              <Activity className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold text-white mb-3">Overload Monitor & Activity Suggestions</h4>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Exceeded your target today? Don't stress. We provide gentle, MET-calculated activities to rebalance your day safely without extreme compensation.
            </p>
            <div className="text-xs font-semibold text-primary flex items-center space-x-1">
              <span>Healthy, Non-Punitive Balance</span>
            </div>
          </div>

          {/* Card 6 */}
          <div className="p-8 rounded-2xl bg-charcoal/40 border border-charcoal hover:border-primary/50 transition-all hover:-translate-y-1 group">
            <div className="w-12 h-12 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold text-white mb-3">Progress Analytics & Achievements</h4>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Visualize 7, 30, and 90-day weight trends, circumference measurements, and unlock motivating consistency badges as you crush your milestones.
            </p>
            <div className="text-xs font-semibold text-primary flex items-center space-x-1">
              <span>Interactive Recharts Graphs</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. How It Works */}
      <section className="py-20 bg-charcoal/20 border-y border-charcoal/60 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16 space-y-3">
            <h2 className="text-xs font-bold text-primary tracking-widest uppercase">The Path To Results</h2>
            <h3 className="text-3xl font-black text-white">How CALORIE CALCY Works</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center space-y-4 p-6 rounded-2xl bg-dark/60 border border-charcoal">
              <div className="w-12 h-12 mx-auto rounded-full bg-primary text-white font-extrabold flex items-center justify-center text-lg shadow-lg shadow-primary/30">
                1
              </div>
              <h4 className="text-lg font-bold text-white">Quick 2-Minute Onboarding</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Provide your height, weight, activity frequency, and fitness objective (Fat Loss, Muscle Building, Maintenance).
              </p>
            </div>

            <div className="text-center space-y-4 p-6 rounded-2xl bg-dark/60 border border-charcoal">
              <div className="w-12 h-12 mx-auto rounded-full bg-primary text-white font-extrabold flex items-center justify-center text-lg shadow-lg shadow-primary/30">
                2
              </div>
              <h4 className="text-lg font-bold text-white">Get Calibrated Targets</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Receive your Mifflin-St Jeor BMR, TDEE, exact calorie ceiling, and protein/carb/fat targets automatically.
              </p>
            </div>

            <div className="text-center space-y-4 p-6 rounded-2xl bg-dark/60 border border-charcoal">
              <div className="w-12 h-12 mx-auto rounded-full bg-primary text-white font-extrabold flex items-center justify-center text-lg shadow-lg shadow-primary/30">
                3
              </div>
              <h4 className="text-lg font-bold text-white">Log, Train & Transform</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Track meals, complete workouts, stay hydrated, and chat with CALCY AI Coach whenever you need advice.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Testimonials */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16 space-y-3">
          <h2 className="text-xs font-bold text-primary tracking-widest uppercase">Member Transformations</h2>
          <h3 className="text-3xl sm:text-4xl font-black text-white">What Athletes & Everyday Lifters Say</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-2xl bg-charcoal/40 border border-charcoal space-y-4">
            <div className="flex text-amber-400 space-x-1">
              {"★".repeat(5)}
            </div>
            <p className="text-sm text-gray-300 italic leading-relaxed">
              "Finally a fitness tracker that understands Indian meals! Being able to log dal, rotis, and paneer with exact gram accuracy without guesswork made dropping 8kg sustainable."
            </p>
            <div className="pt-2">
              <p className="font-bold text-white text-sm">Rahul Sharma</p>
              <p className="text-xs text-gray-500">Software Architect, Lost 8.4 kg</p>
            </div>
          </div>

          <div className="p-8 rounded-2xl bg-charcoal/40 border border-charcoal space-y-4">
            <div className="flex text-amber-400 space-x-1">
              {"★".repeat(5)}
            </div>
            <p className="text-sm text-gray-300 italic leading-relaxed">
              "The CALCY AI coach is unbelievable. Whenever I go to an outdoor dinner, I ask what to order to stay within my protein targets, and it suggests realistic, guilt-free choices."
            </p>
            <div className="pt-2">
              <p className="font-bold text-white text-sm">Priya Patel</p>
              <p className="text-xs text-gray-500">CrossFit Athlete & Product Lead</p>
            </div>
          </div>

          <div className="p-8 rounded-2xl bg-charcoal/40 border border-charcoal space-y-4">
            <div className="flex text-amber-400 space-x-1">
              {"★".repeat(5)}
            </div>
            <p className="text-sm text-gray-300 italic leading-relaxed">
              "I love the Calorie Overload activity suggestions. When I overeat at family weddings, it gives me a gentle 35-min brisk walk suggestion instead of making me feel terrible."
            </p>
            <div className="pt-2">
              <p className="font-bold text-white text-sm">Arjun Verma</p>
              <p className="text-xs text-gray-500">Strength Lifter, Lean Bulk</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FAQs */}
      <section className="py-20 bg-charcoal/20 border-t border-charcoal/60 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12 space-y-3">
            <h2 className="text-xs font-bold text-primary tracking-widest uppercase">Got Questions?</h2>
            <h3 className="text-3xl font-black text-white">Frequently Asked Questions</h3>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="rounded-xl bg-dark/80 border border-charcoal overflow-hidden transition-colors"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                  className="w-full text-left p-5 flex items-center justify-between text-sm sm:text-base font-semibold text-white hover:text-primary transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${activeFaq === i ? 'rotate-180 text-primary' : ''}`} />
                </button>
                {activeFaq === i && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-gray-400 leading-relaxed border-t border-charcoal/50 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Final Call To Action */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 text-center relative overflow-hidden bg-gradient-to-t from-dark to-charcoal/40">
        <div className="max-w-4xl mx-auto space-y-8 relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-primary mx-auto flex items-center justify-center shadow-2xl shadow-primary/40 animate-bounce">
            <Flame className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white uppercase tracking-tight">
            Ready To Own Your Fitness Journey?
          </h2>
          <p className="max-w-xl mx-auto text-gray-300 text-sm sm:text-base">
            Join thousands tracking calories, planning progressive workouts, and achieving real, lasting results without starvation.
          </p>
          <div className="pt-2">
            <Link
              to="/register"
              className="inline-flex items-center space-x-2 px-10 py-4 rounded-xl bg-primary hover:bg-primary-dark text-white font-extrabold text-lg shadow-2xl shadow-primary/40 hover:scale-105 active:scale-95 transition-all"
            >
              <span>Get Started Now</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

    </div>
  )
}
