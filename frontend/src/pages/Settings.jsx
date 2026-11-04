import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { useToast } from '../contexts/ToastContext'
import fitnessService from '../services/fitnessService'
import {
  Settings as SettingsIcon,
  User,
  Bell,
  Lock,
  Download,
  Trash2,
  CheckCircle2,
  Moon,
  Sun,
  ShieldAlert
} from 'lucide-react'

export default function Settings() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { addToast } = useToast()

  const [activeTab, setActiveTab] = useState('PROFILE')
  const [profile, setProfile] = useState(null)
  const [notifications, setNotifications] = useState({
    mealReminders: true,
    workoutReminders: true,
    waterReminders: true,
    sleepReminders: true,
    dailyProgressReminders: true,
    weeklySummaryEmails: true
  })

  // Password state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [passwordLoading, setPasswordLoading] = useState(false)

  const loadSettings = async () => {
    try {
      const p = await fitnessService.getProfile()
      setProfile(p)

      const n = await fitnessService.getNotificationPreferences()
      if (n) setNotifications(n)
    } catch (ignored) {}
  }

  useEffect(() => {
    loadSettings()
  }, [])

  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    try {
      const updated = await fitnessService.updateProfile(profile)
      setProfile(updated)
      addToast({ type: 'success', message: 'Fitness profile & targets updated!' })
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to update profile' })
    }
  }

  const handleUpdateNotifications = async (field, val) => {
    const updated = { ...notifications, [field]: val }
    setNotifications(updated)
    try {
      await fitnessService.updateNotificationPreferences(updated)
      addToast({ type: 'success', message: 'Notification preference saved' })
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to update preferences' })
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      addToast({ type: 'error', message: 'New passwords do not match' })
      return
    }

    try {
      setPasswordLoading(true)
      await fitnessService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      })
      addToast({ type: 'success', message: 'Password changed successfully' })
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      addToast({ type: 'error', message: err.message || 'Failed to change password' })
    } finally {
      setPasswordLoading(false)
    }
  }

  const handleExportData = async () => {
    try {
      const data = await fitnessService.exportUserData()
      const jsonStr = JSON.stringify(data, null, 2)
      const blob = new Blob([jsonStr], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `calorie-calcy-data-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      addToast({ type: 'success', message: 'User data exported successfully!' })
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to export data' })
    }
  }

  const handleDeleteAccount = async () => {
    if (window.confirm('Are you ABSOLUTELY sure you want to delete your account? All logs, meals, workouts, and AI history will be permanently erased.')) {
      try {
        await fitnessService.deleteAccount()
        logout()
      } catch (err) {
        addToast({ type: 'error', message: 'Failed to delete account' })
      }
    }
  }

  return (
    <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto">
      
      {/* Header Banner */}
      <div className="bg-charcoal/40 border border-charcoal-light/60 p-6 rounded-3xl backdrop-blur-md">
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center">
          <SettingsIcon className="w-7 h-7 text-primary mr-2" />
          User Profile & Settings
        </h1>
        <p className="text-xs text-gray-400 mt-1">
          Manage personal stats, notification schedules, security credentials, and data privacy
        </p>
      </div>

      {/* Settings Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-charcoal pb-2 overflow-x-auto custom-scrollbar">
        {[
          { id: 'PROFILE', label: 'Profile & Targets', icon: User },
          { id: 'NOTIFICATIONS', label: 'Reminders', icon: Bell },
          { id: 'SECURITY', label: 'Password', icon: Lock },
          { id: 'DATA', label: 'Data & Privacy', icon: Download }
        ].map(t => {
          const Icon = t.icon
          const isSel = activeTab === t.id
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
                isSel
                  ? 'bg-primary text-white shadow-lg shadow-primary/25'
                  : 'text-gray-400 hover:text-white hover:bg-charcoal/60'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          )
        })}
      </div>

      {/* Tab 1: Profile & Target Editing */}
      {activeTab === 'PROFILE' && profile && (
        <form onSubmit={handleUpdateProfile} className="p-8 rounded-3xl bg-charcoal/40 border border-charcoal-light/60 space-y-6 shadow-xl animate-fadeIn">
          <h3 className="text-lg font-bold text-white">Edit Profile & Fitness Goals</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Full Name</label>
              <input
                type="text"
                value={profile.fullName || ''}
                onChange={e => setProfile({ ...profile, fullName: e.target.value })}
                className="w-full px-4 py-2.5 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Primary Fitness Goal</label>
              <select
                value={profile.primaryGoal || 'FAT_LOSS'}
                onChange={e => setProfile({ ...profile, primaryGoal: e.target.value })}
                className="w-full px-4 py-2.5 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
              >
                <option value="FAT_LOSS">Fat Loss</option>
                <option value="MUSCLE_BUILDING">Muscle Building</option>
                <option value="WEIGHT_MAINTENANCE">Weight Maintenance</option>
                <option value="STRENGTH">Strength</option>
                <option value="ENDURANCE">Endurance</option>
                <option value="GENERAL_FITNESS">General Fitness</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Current Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={profile.currentWeightKg || ''}
                onChange={e => setProfile({ ...profile, currentWeightKg: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Target Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={profile.targetWeightKg || ''}
                onChange={e => setProfile({ ...profile, targetWeightKg: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Daily Calorie Target (kcal)</label>
              <input
                type="number"
                value={profile.dailyCalorieTarget || ''}
                onChange={e => setProfile({ ...profile, dailyCalorieTarget: parseInt(e.target.value) || 2000 })}
                className="w-full px-4 py-2.5 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Daily Protein Target (g)</label>
              <input
                type="number"
                value={profile.dailyProteinTarget || ''}
                onChange={e => setProfile({ ...profile, dailyProteinTarget: parseInt(e.target.value) || 120 })}
                className="w-full px-4 py-2.5 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-charcoal flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-lg shadow-primary/25 transition-all flex items-center space-x-1"
            >
              <CheckCircle2 className="w-4 h-4 mr-1" />
              <span>Save Profile Changes</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab 2: Reminders & Notifications */}
      {activeTab === 'NOTIFICATIONS' && (
        <div className="p-8 rounded-3xl bg-charcoal/40 border border-charcoal-light/60 space-y-6 shadow-xl animate-fadeIn">
          <h3 className="text-lg font-bold text-white">Daily Health Reminders</h3>

          <div className="space-y-4">
            {[
              { id: 'mealReminders', label: 'Meal Logging Reminders', desc: 'Alerts to log breakfast, lunch, and dinner' },
              { id: 'workoutReminders', label: 'Workout Schedule Alerts', desc: 'Notifications on scheduled training days' },
              { id: 'waterReminders', label: 'Hydration Pings', desc: 'Hourly prompts to drink water and meet target' },
              { id: 'sleepReminders', label: 'Sleep Routine Bedtime Notification', desc: 'Reminders to wind down 30 minutes before bed' },
              { id: 'dailyProgressReminders', label: 'Evening Summary Check', desc: 'Review your total energy expenditure and deficit' },
              { id: 'weeklySummaryEmails', label: 'Weekly Fitness Champion Digest', desc: 'Weekly analytics recap and streak awards' }
            ].map(item => (
              <div key={item.id} className="flex items-center justify-between p-4 rounded-2xl bg-dark/70 border border-charcoal">
                <div>
                  <p className="text-xs font-bold text-white">{item.label}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications[item.id] || false}
                  onChange={e => handleUpdateNotifications(item.id, e.target.checked)}
                  className="w-5 h-5 rounded border-charcoal bg-dark text-primary focus:ring-primary cursor-pointer"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Security & Password */}
      {activeTab === 'SECURITY' && (
        <form onSubmit={handleChangePassword} className="p-8 rounded-3xl bg-charcoal/40 border border-charcoal-light/60 space-y-4 shadow-xl max-w-md animate-fadeIn">
          <h3 className="text-lg font-bold text-white">Change Password</h3>

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Current Password</label>
            <input
              type="password"
              required
              value={passwordForm.currentPassword}
              onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">New Password</label>
            <input
              type="password"
              required
              value={passwordForm.newPassword}
              onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Confirm New Password</label>
            <input
              type="password"
              required
              value={passwordForm.confirmPassword}
              onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={passwordLoading}
              className="w-full py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-md shadow-primary/20 transition-all flex items-center justify-center space-x-1"
            >
              <span>Update Password</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab 4: Data Portability & Danger Zone */}
      {activeTab === 'DATA' && (
        <div className="p-8 rounded-3xl bg-charcoal/40 border border-charcoal-light/60 space-y-6 shadow-xl animate-fadeIn">
          <div>
            <h3 className="text-lg font-bold text-white">GDPR & Data Portability</h3>
            <p className="text-xs text-gray-400 mt-1">Export your complete fitness profile, food logs, workout history, and weight records in portable JSON format.</p>
            <button
              onClick={handleExportData}
              className="mt-3 px-5 py-2.5 rounded-xl bg-charcoal hover:bg-charcoal-light border border-charcoal text-white font-bold text-xs flex items-center space-x-2 transition-colors"
            >
              <Download className="w-4 h-4 text-primary" />
              <span>Export All Personal Data (.JSON)</span>
            </button>
          </div>

          {/* Danger Zone */}
          <div className="pt-6 border-t border-red-500/20 space-y-3">
            <div className="flex items-center space-x-2 text-red-400">
              <ShieldAlert className="w-5 h-5" />
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Danger Zone</h4>
            </div>
            <p className="text-xs text-gray-400">Permanently delete your CALORIE CALCY account and erase all database records.</p>
            <button
              onClick={handleDeleteAccount}
              className="px-5 py-2.5 rounded-xl bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white border border-red-600/40 text-xs font-bold transition-all"
            >
              Delete My Account Permanently
            </button>
          </div>
        </div>
      )}

    </div>
  )
}
