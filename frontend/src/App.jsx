import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import PublicLayout from './components/layout/PublicLayout'
import AppLayout from './components/layout/AppLayout'
import LoadingSpinner from './components/common/LoadingSpinner'

// Pages
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import FoodTracker from './pages/FoodTracker'
import DietPlanner from './pages/DietPlanner'
import WorkoutPlanner from './pages/WorkoutPlanner'
import ActivityTracker from './pages/ActivityTracker'
import WaterTracker from './pages/WaterTracker'
import SleepTracker from './pages/SleepTracker'
import StepTracker from './pages/StepTracker'
import Calculators from './pages/Calculators'
import Progress from './pages/Progress'
import AICoach from './pages/AICoach'
import Achievements from './pages/Achievements'
import Settings from './pages/Settings'
import NotFound from './pages/NotFound'

// Protected route wrapper
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <LoadingSpinner fullPage />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}

// Guest route - redirect if already logged in
function GuestRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <LoadingSpinner fullPage />
  }

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

export default function App() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
        <Route
          path="/login"
          element={
            <GuestRoute>
              <Login />
            </GuestRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestRoute>
              <Register />
            </GuestRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Onboarding Wizard */}
      <Route
        path="/onboarding"
        element={
          <ProtectedRoute>
            <Onboarding />
          </ProtectedRoute>
        }
      />

      {/* Authenticated Dashboard Pages */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/food-tracker" element={<FoodTracker />} />
        <Route path="/diet-plans" element={<DietPlanner />} />
        <Route path="/workouts" element={<WorkoutPlanner />} />
        <Route path="/activities" element={<ActivityTracker />} />
        <Route path="/water" element={<WaterTracker />} />
        <Route path="/sleep" element={<SleepTracker />} />
        <Route path="/steps" element={<StepTracker />} />
        <Route path="/calculators" element={<Calculators />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/ai-coach" element={<AICoach />} />
        <Route path="/achievements" element={<Achievements />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Routes>
  )
}
