import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthContext'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import CatalogPage from './pages/CatalogPage'
import ChangePasswordPage from './pages/ChangePasswordPage'
import AdminPage from './pages/AdminPage'
import ServicesPage from './pages/ServicesPage'
import AdminServicesPage from './pages/AdminServicesPage'
import DoctorSchedulePage from './pages/DoctorSchedulePage'
import BookingPage from './pages/BookingPage'
import DoctorDashboardPage from './pages/DoctorDashboardPage'
import DoctorAppointmentPage from './pages/DoctorAppointmentPage'
import PatientCabinetPage from './pages/PatientCabinetPage'
import NotificationsPage from './pages/NotificationsPage'
import AdminReviewsPage from './pages/AdminReviewsPage'
import AdminLayout from './components/AdminLayout'
import AdminStatsPage from './pages/AdminStatsPage'
import AdminUsersPage from './pages/AdminUsersPage'
import AdminDoctorsPage from './pages/AdminDoctorsPage'
import AdminAppointmentsPage from './pages/AdminAppointmentsPage'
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

          <Route path="/admin" element={<RequireAuth role="ADMIN"><AdminPage /></RequireAuth>} />
          <Route path="/admin/services" element={<RequireAuth role="ADMIN"><AdminServicesPage /></RequireAuth>} />
          <Route path="/admin/reviews" element={<RequireAuth role="ADMIN"><AdminReviewsPage /></RequireAuth>} />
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