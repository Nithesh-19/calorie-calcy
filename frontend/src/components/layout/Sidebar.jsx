import { NavLink } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import {
  LayoutDashboard,
  UtensilsCrossed,
  Salad,
  Dumbbell,
  Activity,
  Droplets,
  Moon,
  Footprints,
  Calculator,
  TrendingUp,
  Bot,
  Trophy,
  Settings,
  ChevronLeft,
  ChevronRight,
  Flame
} from 'lucide-react'
import { useState } from 'react'

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Food Tracker', path: '/food-tracker', icon: UtensilsCrossed },
  { name: 'Diet Plans', path: '/diet-plans', icon: Salad },
  { name: 'Workout Planner', path: '/workouts', icon: Dumbbell },
  { name: 'Activity Log', path: '/activities', icon: Activity },
  { name: 'Water Tracker', path: '/water', icon: Droplets },
  { name: 'Sleep Tracker', path: '/sleep', icon: Moon },
  { name: 'Step Tracker', path: '/steps', icon: Footprints },
  { name: 'Calculators', path: '/calculators', icon: Calculator },
  { name: 'Progress & Analytics', path: '/progress', icon: TrendingUp },
  { name: 'CALCY AI Coach', path: '/ai-coach', icon: Bot, highlight: true },
  { name: 'Achievements', path: '/achievements', icon: Trophy },
  { name: 'Settings', path: '/settings', icon: Settings },
]

export default function Sidebar() {
  const { user } = useAuth()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={`relative hidden md:flex flex-col bg-dark border-r border-charcoal/50 text-white transition-all duration-300 z-30 select-none ${
        collapsed ? 'w-20' : 'w-64'
      }`}
      style={{ minHeight: 'calc(100vh - 4rem)' }}
    >
      {/* Collapse Toggle Button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-6 w-6 h-6 rounded-full bg-charcoal border border-charcoal-light flex items-center justify-center text-gray-300 hover:text-white shadow-md z-40 transition-transform duration-200"
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
      </button>

      {/* Navigation Links */}
      <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative ${
                  isActive
                    ? 'bg-primary text-white shadow-lg shadow-primary/25 font-semibold'
                    : item.highlight
                    ? 'text-amber-400 bg-amber-500/10 hover:bg-amber-500/20'
                    : 'text-gray-400 hover:text-white hover:bg-charcoal/60'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-white' : item.highlight ? 'text-amber-400' : 'text-gray-400 group-hover:text-white'
                    } ${!collapsed ? 'mr-3' : 'mx-auto'}`}
                  />
                  {!collapsed && (
                    <span className="truncate">{item.name}</span>
                  )}
                  {item.highlight && !collapsed && (
                    <span className="ml-auto text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/30 text-amber-300">
                      AI
                    </span>
                  )}

                  {/* Tooltip for collapsed mode */}
                  {collapsed && (
                    <div className="absolute left-full ml-3 px-2.5 py-1 rounded-md bg-charcoal text-white text-xs whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity shadow-lg z-50">
                      {item.name}
                    </div>
                  )}
                </>
              )}
            </NavLink>
          )
        })}
      </div>

      {/* Mini Profile Card */}
      {!collapsed && user && (
        <div className="p-3 mx-3 mb-4 rounded-xl bg-charcoal/60 border border-charcoal/80 flex items-center space-x-3">
          <div className="w-9 h-9 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
            {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-white truncate">{user.fullName}</p>
            <p className="text-[10px] text-gray-400 truncate">{user.email}</p>
          </div>
        </div>
      )}
    </aside>
  )
}
