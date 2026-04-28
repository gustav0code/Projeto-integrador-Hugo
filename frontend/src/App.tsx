import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'

import Login from './pages/Login'
import AdminLayout from './components/layouts/AdminLayout'
import MemberLayout from './components/layouts/MemberLayout'

import AdminDashboard from './pages/admin/Dashboard'
import AdminMembers from './pages/admin/Members'
import AdminFinancial from './pages/admin/Financial'
import AdminPlans from './pages/admin/Plans'
import AdminExercises from './pages/admin/Exercises'

import MemberHome from './pages/member/Home'
import MemberWorkout from './pages/member/Workout'
import MemberHistory from './pages/member/History'
import MemberRanking from './pages/member/Ranking'
import MemberProfile from './pages/member/Profile'

function AppRoutes() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  if (user.role === 'Admin') {
    return (
      <Routes>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="members" element={<AdminMembers />} />
          <Route path="financial" element={<AdminFinancial />} />
          <Route path="plans" element={<AdminPlans />} />
          <Route path="exercises" element={<AdminExercises />} />
        </Route>
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route path="/member" element={<MemberLayout />}>
        <Route index element={<MemberHome />} />
        <Route path="workout" element={<MemberWorkout />} />
        <Route path="history" element={<MemberHistory />} />
        <Route path="ranking" element={<MemberRanking />} />
        <Route path="profile" element={<MemberProfile />} />
      </Route>
      <Route path="*" element={<Navigate to="/member" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
