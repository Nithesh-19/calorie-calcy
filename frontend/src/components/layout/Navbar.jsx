import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'
import { 
  Flame, 
  Menu, 
  X, 
  Sun, 
  Moon, 
  User as UserIcon, 
  LogOut, 
  Settings, 
  Bell,
  ChevronDown 
} from 'lucide-react'

export default function Navbar({ isPublic = false }) {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'Hydration Target',
      desc: 'Drink 500ml water to keep metabolic rate elevated.',
      time: '1h ago',
      type: 'WATER',
      unread: true
    },
    {
      id: 2,
      title: 'Meal Macro Tracking',
      desc: 'Log your dinner protein to stay on track for your goal.',
      time: '2h ago',
      type: 'MEAL',
      unread: true
    },
    {
      id: 3,
      title: 'Workout Schedule',
      desc: 'Scheduled Push Routine ready for today.',
      time: 'Today',
      type: 'WORKOUT',
      unread: false
    }
  ])

  const unreadCount = notifications.filter(n => n.unread).length

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })))
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="sticky top-0 z-40 w-full backdrop-blur-md bg-dark/90 border-b border-charcoal/50 text-white transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <Link to={user ? "/dashboard" : "/"} className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-primary-dark flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform duration-200">
              <Flame className="w-6 h-6 text-white animate-pulse" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-primary">
                CALORIE<span className="text-primary ml-1">CALCY</span>
              </span>
              <p className="text-[10px] tracking-widest uppercase text-gray-400 font-semibold hidden sm:block -mt-1">
                Your Body. Your Journey.
              </p>
            </div>
          </Link>

          {/* Desktop Right Nav */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-charcoal/60 hover:bg-charcoal text-gray-300 hover:text-white transition-colors"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-blue-400" />}
            </button>

            {user ? (
              <div className="flex items-center space-x-3">
                {/* Notification Bell */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setNotifOpen(!notifOpen)
                      setDropdownOpen(false)
                    }}
                    className="p-2 rounded-lg bg-charcoal/60 hover:bg-charcoal text-gray-300 hover:text-white transition-colors relative"
                    title="Notifications & Reminders"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary text-[10px] font-black flex items-center justify-center text-white ring-2 ring-dark animate-pulse">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notifications Dropdown */}
                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-charcoal border border-charcoal-light shadow-2xl py-3 text-sm z-50 animate-fadeIn">
                      <div className="px-4 pb-2 border-b border-charcoal-light/60 flex items-center justify-between">
                        <span className="font-extrabold text-white text-xs tracking-wider uppercase">
                          Reminders & Alerts
                        </span>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllRead}
                            className="text-[11px] text-primary hover:underline font-bold"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      <div className="max-h-64 overflow-y-auto custom-scrollbar divide-y divide-charcoal-light/40">
                        {notifications.map((n) => (
                          <div
                            key={n.id}
                            className={`p-3 text-xs transition-colors hover:bg-white/5 ${
                              n.unread ? 'bg-primary/5' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-bold text-white">{n.title}</span>
                              <span className="text-[10px] text-gray-500">{n.time}</span>
                            </div>
                            <p className="text-gray-300 text-[11px] leading-relaxed">{n.desc}</p>
                          </div>
                        ))}
                      </div>

                      <div className="px-4 pt-2 border-t border-charcoal-light/40 text-center">
                        <Link
                          to="/settings"
                          onClick={() => setNotifOpen(false)}
                          className="text-[11px] text-gray-400 hover:text-white transition-colors"
                        >
                          Configure Reminder Preferences &rarr;
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                {/* User menu */}
                <div className="relative">
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center space-x-2 p-1.5 rounded-lg bg-charcoal/60 hover:bg-charcoal transition-colors border border-charcoal text-left"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-primary font-bold text-sm">
                      {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <span className="text-sm font-medium text-gray-200 pr-1 max-w-[120px] truncate">
                      {user.fullName || 'User'}
                    </span>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </button>

                  {/* Dropdown Menu */}
                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 rounded-xl bg-charcoal border border-charcoal-light shadow-2xl py-1 text-sm z-50 animate-fadeIn">
                      <div className="px-4 py-2 border-b border-charcoal-light/40">
                        <p className="font-semibold text-white truncate">{user.fullName}</p>
                        <p className="text-xs text-gray-400 truncate">{user.email}</p>
                      </div>
                      <Link
                        to="/settings"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center px-4 py-2.5 text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <Settings className="w-4 h-4 mr-2.5 text-gray-400" />
                        Settings
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center px-4 py-2.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4 mr-2.5" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-gray-300 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2 text-sm font-semibold text-white bg-primary hover:bg-primary-dark rounded-lg shadow-md shadow-primary/25 hover:shadow-primary/40 transition-all duration-200"
                >
                  Get Started Free
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <div className="flex md:hidden items-center space-x-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-charcoal/60 text-gray-300"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-blue-400" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-charcoal/60 text-gray-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-charcoal/60 bg-dark px-4 pt-3 pb-6 space-y-3 animate-slideDown">
          {user ? (
            <div className="space-y-2">
              <div className="p-3 rounded-lg bg-charcoal/40 mb-3">
                <p className="font-semibold text-white">{user.fullName}</p>
                <p className="text-xs text-gray-400">{user.email}</p>
              </div>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:bg-charcoal"
              >
                Dashboard
              </Link>
              <Link
                to="/food-tracker"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:bg-charcoal"
              >
                Food Tracker
              </Link>
              <Link
                to="/workouts"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:bg-charcoal"
              >
                Workouts
              </Link>
              <Link
                to="/ai-coach"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-primary hover:bg-charcoal"
              >
                Ask CALCY AI Coach
              </Link>
              <Link
                to="/settings"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:bg-charcoal"
              >
                Settings
              </Link>
              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-400 hover:bg-red-500/10"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center py-2.5 rounded-lg border border-charcoal text-gray-200 font-semibold"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center py-2.5 rounded-lg bg-primary text-white font-semibold shadow-lg shadow-primary/25"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  )
}
