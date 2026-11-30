import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import authService from '../services/authService'
import { Flame, Mail, Lock, ArrowRight, Eye, EyeOff, Dumbbell, Key, CheckCircle2, X } from 'lucide-react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { login } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Please enter both email and password')
      return
    }

    setLoading(true)
    try {
      const response = await login(email, password)
      addToast({ type: 'success', message: 'Welcome back!' })

      // If user hasn't completed onboarding, redirect there
      if (response.user && !response.user.onboardingCompleted) {
        navigate('/onboarding')
      } else {
        navigate('/dashboard')
      }
    } catch (err) {
      let msg = 'Invalid email or password'
      if (typeof err === 'string') {
        msg = err
      } else if (typeof err?.message === 'string') {
        msg = err.message
      } else if (err?.message && typeof err.message === 'object') {
        msg = err.message.message || err.message.code || JSON.stringify(err.message)
      } else if (typeof err?.error === 'string') {
        msg = err.error
      } else if (err?.code) {
        msg = `${err.code}: ${err.message || 'Authentication error'}`
      }
      setError(String(msg))
      addToast({ type: 'error', message: String(msg) })
    } finally {
      setLoading(false)
    }
  }

  // Quick helper to fill demo credentials
  const fillDemo = () => {
    setEmail('athlete@caloriecalcy.com')
    setPassword('Password123!')
  }

  // Forgot / Reset Password state
  const [forgotModalOpen, setForgotModalOpen] = useState(false)
  const [forgotStep, setForgotStep] = useState(1) // 1: request, 2: reset
  const [forgotEmail, setForgotEmail] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [forgotLoading, setForgotLoading] = useState(false)
  const [forgotMessage, setForgotMessage] = useState('')

  const handleForgotPassword = async (e) => {
    e.preventDefault()
    if (!forgotEmail) {
      addToast({ type: 'error', message: 'Enter your registered email' })
      return
    }
    setForgotLoading(true)
    try {
      const res = await authService.forgotPassword(forgotEmail)
      const token = res?.resetToken || res?.data?.resetToken || ''
      if (token) {
        setResetToken(token)
        setForgotMessage(`Reset token detected: ${token}`)
      } else {
        setForgotMessage('Reset instructions sent.')
      }
      setForgotStep(2)
      addToast({ type: 'success', message: 'Reset token generated! Set your new password.' })
    } catch (err) {
      addToast({ type: 'error', message: err.message || 'Failed to request password reset' })
    } finally {
      setForgotLoading(false)
    }
  }

  const handleResetPassword = async (e) => {
    e.preventDefault()
    if (!resetToken || !newPassword) {
      addToast({ type: 'error', message: 'Token and new password are required' })
      return
    }
    if (newPassword !== confirmPassword) {
      addToast({ type: 'error', message: 'Passwords do not match' })
      return
    }
    setForgotLoading(true)
    try {
      await authService.resetPassword({
        token: resetToken,
        newPassword,
        confirmPassword
      })
      addToast({ type: 'success', message: 'Password reset successfully! You can now sign in.' })
      setEmail(forgotEmail)
      setPassword(newPassword)
      setForgotModalOpen(false)
      setForgotStep(1)
      setResetToken('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      addToast({ type: 'error', message: err.message || 'Failed to reset password' })
    } finally {
      setForgotLoading(false)
    }
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-md w-full space-y-8 bg-charcoal/50 border border-charcoal-light/60 p-8 rounded-2xl shadow-2xl backdrop-blur-sm">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 rounded-xl bg-primary items-center justify-center shadow-lg shadow-primary/30 mb-2">
            <Flame className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
            Welcome Back
          </h2>
          <p className="text-xs text-gray-400">
            Sign in to access your calories, workouts, and AI coach
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs text-center font-medium animate-fadeIn">
            {typeof error === 'string' ? error : (error?.message || error?.code || JSON.stringify(error))}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                <Mail className="w-5 h-5" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="athlete@example.com"
                required
                className="w-full pl-10 pr-4 py-2.5 bg-dark border border-charcoal-light rounded-xl text-white text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">
                Password
              </label>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                <Lock className="w-5 h-5" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-10 pr-10 py-2.5 bg-dark border border-charcoal-light rounded-xl text-white text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-200"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center text-gray-400 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-charcoal bg-dark text-primary focus:ring-primary mr-2"
              />
              Remember me
            </label>
            <button
              type="button"
              onClick={() => {
                setForgotModalOpen(true)
                setForgotStep(1)
                setForgotEmail(email || '')
              }}
              className="text-primary hover:text-primary-light font-semibold cursor-pointer transition-colors"
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-sm shadow-lg shadow-primary/25 hover:shadow-primary/40 active:scale-[0.99] transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo filler */}
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={fillDemo}
            className="text-xs text-gray-400 hover:text-primary transition-colors inline-flex items-center space-x-1"
          >
            <Dumbbell className="w-3.5 h-3.5 mr-1" />
            <span>Use Demo Credentials</span>
          </button>
        </div>

        {/* Footer link */}
        <div className="text-center pt-4 border-t border-charcoal text-xs text-gray-400">
          Don't have an account yet?{' '}
          <Link to="/register" className="text-primary hover:underline font-bold ml-1">
            Create account
          </Link>
        </div>
      </div>

      {/* Forgot / Reset Password Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-charcoal border border-charcoal-light rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-5 shadow-2xl relative">
            <button
              onClick={() => setForgotModalOpen(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                <Key className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  {forgotStep === 1 ? 'Reset Your Password' : 'Enter New Password'}
                </h3>
                <p className="text-xs text-gray-400">
                  {forgotStep === 1
                    ? 'Enter your account email to receive a password reset token'
                    : 'Provide the reset token and choose a new password'}
                </p>
              </div>
            </div>

            {forgotStep === 1 ? (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-300 block mb-1">Registered Email</label>
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    required
                    placeholder="athlete@example.com"
                    className="w-full bg-dark/90 border border-charcoal-light rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setForgotModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-charcoal-light text-gray-300 text-xs font-semibold hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-md shadow-primary/25 disabled:opacity-50"
                  >
                    {forgotLoading ? 'Sending...' : 'Get Reset Token'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4">
                {forgotMessage && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                    <span>{forgotMessage}</span>
                  </div>
                )}
                <div>
                  <label className="text-xs font-semibold text-gray-300 block mb-1">Reset Token</label>
                  <input
                    type="text"
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    required
                    placeholder="Paste your reset token"
                    className="w-full bg-dark/90 border border-charcoal-light rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-300 block mb-1">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    placeholder="At least 6 characters"
                    className="w-full bg-dark/90 border border-charcoal-light rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-300 block mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    placeholder="Repeat new password"
                    className="w-full bg-dark/90 border border-charcoal-light rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="flex justify-between items-center pt-2">
                  <button
                    type="button"
                    onClick={() => setForgotStep(1)}
                    className="text-xs text-gray-400 hover:text-white"
                  >
                    &larr; Back
                  </button>
                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={() => setForgotModalOpen(false)}
                      className="px-4 py-2 rounded-xl bg-charcoal-light text-gray-300 text-xs font-semibold hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={forgotLoading}
                      className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-md shadow-primary/25 disabled:opacity-50"
                    >
                      {forgotLoading ? 'Updating...' : 'Set New Password'}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
