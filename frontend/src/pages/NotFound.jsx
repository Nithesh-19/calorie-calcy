import { Link } from 'react-router-dom'
import { Dumbbell, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-20 h-20 rounded-3xl bg-charcoal border border-charcoal-light flex items-center justify-center text-primary mb-6 shadow-2xl animate-bounce">
        <Dumbbell className="w-10 h-10" />
      </div>
      <h1 className="text-6xl sm:text-7xl font-black text-white tracking-tight">404</h1>
      <h2 className="text-xl sm:text-2xl font-bold text-gray-200 mt-2">
        Looks Like This Page Skipped Leg Day.
      </h2>
      <p className="text-xs sm:text-sm text-gray-400 max-w-md mx-auto mt-2 leading-relaxed">
        The route you are searching for doesn't exist or has been relocated to another workout station.
      </p>
      <Link
        to="/dashboard"
        className="mt-6 px-6 py-3 rounded-2xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all flex items-center space-x-2"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Dashboard</span>
      </Link>
    </div>
  )
}
