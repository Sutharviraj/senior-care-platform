import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import DashboardPage from './pages/DashboardPage'
import ResidentsPage from './pages/ResidentsPage'
import MedicationsPage from './pages/MedicationsPage'
import HealthPage from './pages/HealthPage'
import AICompanionPage from './pages/AICompanionPage'
import GamesPage from './pages/GamesPage'
import MoodPage from './pages/MoodPage'
import ActivitiesPage from './pages/ActivitiesPage'
import DonationsPage from './pages/DonationsPage'
import VolunteersPage from './pages/VolunteersPage'
import FaceRecognitionPage from './pages/FaceRecognitionPage'
import HelpdeskPage from './pages/HelpdeskPage'
import ResidentDashboardPage from './pages/ResidentDashboardPage'

const adminRoles = ['system_admin', 'ngo_admin']
const staffRoles = [...adminRoles, 'medical_staff', 'care_staff']
const allRoles = [...staffRoles, 'resident']

const ProtectedRoute = ({ children, roles }: { children: React.ReactNode; roles?: string[] }) => {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" /></div>
  if (!user) return <Navigate to="/login" replace />
  if (roles && roles.length > 0 && !roles.includes(user.role)) return <Navigate to={user.role === 'resident' ? '/resident' : '/dashboard'} replace />
  return <>{children}</>
}

const AppRoutes = () => {
  const { user } = useAuth()

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/" element={<Navigate to={user?.role === 'resident' ? '/resident' : '/dashboard'} replace />} />

      <Route path="/dashboard" element={
        <ProtectedRoute roles={adminRoles}>
          <Layout><DashboardPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/resident" element={
        <ProtectedRoute roles={['resident']}>
          <Layout><ResidentDashboardPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/residents" element={
        <ProtectedRoute roles={staffRoles}>
          <Layout><ResidentsPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/medications" element={
        <ProtectedRoute roles={allRoles}>
          <Layout><MedicationsPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/health" element={
        <ProtectedRoute roles={allRoles}>
          <Layout><HealthPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/ai-companion" element={
        <ProtectedRoute>
          <Layout><AICompanionPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/games" element={
        <ProtectedRoute>
          <Layout><GamesPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/mood" element={
        <ProtectedRoute>
          <Layout><MoodPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/activities" element={
        <ProtectedRoute>
          <Layout><ActivitiesPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/donations" element={
        <ProtectedRoute roles={adminRoles}>
          <Layout><DonationsPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/volunteers" element={
        <ProtectedRoute roles={staffRoles}>
          <Layout><VolunteersPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/face-recognition" element={
        <ProtectedRoute roles={adminRoles}>
          <Layout><FaceRecognitionPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/helpdesk" element={
        <ProtectedRoute roles={allRoles}>
          <Layout><HelpdeskPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

const App = () => {
  return <AppRoutes />
}

export default App
