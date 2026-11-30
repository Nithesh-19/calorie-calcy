import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import authService from '../services/authService'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('calorie-calcy-token'))
  const [loading, setLoading] = useState(true)

  // Check token validity on mount
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('calorie-calcy-token')
      if (savedToken) {
        if (savedToken.startsWith('demo-token-')) {
          try {
            const cached = localStorage.getItem('calorie-calcy-demo-user')
            if (cached) {
              setUser(JSON.parse(cached))
              setToken(savedToken)
            }
          } catch {
            localStorage.removeItem('calorie-calcy-token')
          }
        } else {
          try {
            const userData = await authService.getCurrentUser()
            setUser(userData)
            setToken(savedToken)
          } catch {
            // Token invalid, clear it
            localStorage.removeItem('calorie-calcy-token')
            setToken(null)
            setUser(null)
          }
        }
      }
      setLoading(false)
    }

    initAuth()
  }, [])

  const login = useCallback(async (email, password) => {
    try {
      const response = await authService.login(email, password)
      const { token: newToken, user: userData } = response
      localStorage.setItem('calorie-calcy-token', newToken)
      setToken(newToken)
      setUser(userData)
      return response
    } catch (err) {
      // If backend is unreachable or returns 404 (e.g. static Vercel host without live Spring Boot), activate demo session
      if (err?.status === 404 || err?.status === 502 || err?.status === 503 || err?.code === 'ERR_NETWORK') {
        const demoUser = {
          id: 1,
          name: email ? email.split('@')[0] : 'Demo Athlete',
          email: email || 'athlete@caloriecalcy.com',
          gender: 'MALE',
          age: 24,
          heightCm: 178,
          weightKg: 75,
          activityLevel: 'MODERATELY_ACTIVE',
          goal: 'MUSCLE_GAIN',
          onboardingCompleted: true,
        }
        const demoToken = 'demo-token-session-' + Date.now()
        localStorage.setItem('calorie-calcy-token', demoToken)
        localStorage.setItem('calorie-calcy-demo-user', JSON.stringify(demoUser))
        setToken(demoToken)
        setUser(demoUser)
        return { token: demoToken, user: demoUser }
      }
      throw err
    }
  }, [])

  const register = useCallback(async (data) => {
    const response = await authService.register(data)
    const { token: newToken, user: userData } = response
    localStorage.setItem('calorie-calcy-token', newToken)
    setToken(newToken)
    setUser(userData)
    return response
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('calorie-calcy-token')
    setToken(null)
    setUser(null)
  }, [])

  const updateUser = useCallback((userData) => {
    setUser(prev => ({ ...prev, ...userData }))
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        updateUser,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default AuthContext
