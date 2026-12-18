import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthContext'
import AdminLayout from './components/AdminLayout'
import AdminAppointmentsPage from './pages/admin/AdminAppointmentsPage'
import AdminDoctorsPage from './pages/admin/AdminDoctorsPage'
import AdminReviewsPage from './pages/admin/AdminReviewsPage'
import AdminServicesPage from './pages/admin/AdminServicesPage'
import AdminStatsPage from './pages/admin/AdminStatsPage'
import AdminUsersPage from './pages/admin/AdminUsersPage'
import ChangePasswordPage from './pages/auth/ChangePasswordPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import DoctorAppointmentPage from './pages/doctor/DoctorAppointmentPage'
import DoctorDashboardPage from './pages/doctor/DoctorDashboardPage'
import DoctorSchedulePage from './pages/doctor/DoctorSchedulePage'
import NotificationsPage from './pages/notifications/NotificationsPage'
import BookingPage from './pages/patient/BookingPage'
import PatientCabinetPage from './pages/patient/PatientCabinetPage'
import CatalogPage from './pages/public/CatalogPage'
import HomePage from './pages/public/HomePage'
import ServicesPage from './pages/public/ServicesPage'
import type { ReactNode } from 'react'

function RequireAuth({ children, role }: { children: ReactNode; role?: string }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to="/" replace />
  return <>{children}</>
}

function RoleHome() {
  const { user } = useAuth()
  if (!user) return <HomePage />
  if (user.mustChangePassword) return <Navigate to="/change-password" replace />
  if (user.role === 'ADMIN') return <Navigate to="/admin" replace />
  if (user.role === 'DOCTOR') return <Navigate to="/doctor" replace />
  return <Navigate to="/patient" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RoleHome />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/doctors" element={<CatalogPage />} />
          <Route path="/catalog" element={<Navigate to="/doctors" replace />} />
          <Route path="/services" element={<ServicesPage />} />

          <Route path="/patient" element={<RequireAuth role="PATIENT"><PatientCabinetPage /></RequireAuth>} />
          <Route path="/notifications" element={<RequireAuth><NotificationsPage /></RequireAuth>} />
          <Route path="/account" element={<Navigate to="/patient" replace />} />

          <Route path="/doctor" element={<RequireAuth role="DOCTOR"><DoctorDashboardPage /></RequireAuth>} />
          <Route path="/doctor/schedule" element={<RequireAuth role="DOCTOR"><DoctorSchedulePage /></RequireAuth>} />
          <Route path="/doctor/appointments/:id" element={<RequireAuth role="DOCTOR"><DoctorAppointmentPage /></RequireAuth>} />

          <Route path="/booking" element={<RequireAuth><BookingPage /></RequireAuth>} />
          <Route path="/change-password" element={<RequireAuth><ChangePasswordPage /></RequireAuth>} />

          <Route path="/admin" element={<RequireAuth role="ADMIN"><AdminLayout /></RequireAuth>}>
            <Route index element={<AdminStatsPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="doctors" element={<AdminDoctorsPage />} />
            <Route path="services" element={<AdminServicesPage />} />
            <Route path="appointments" element={<AdminAppointmentsPage />} />
            <Route path="reviews" element={<AdminReviewsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}