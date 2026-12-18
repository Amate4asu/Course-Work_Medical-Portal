import type { Role } from './auth'

export interface AdminUser {
  id: number
  email: string
  firstName: string
  lastName: string
  phone?: string | null
  role: Role
  active: boolean
  mustChangePassword: boolean
  createdAt: string
}

export interface AdminStats {
  totalUsers: number
  totalDoctors: number
  totalPatients: number
  totalAppointments: number
  appointmentsToday: number
  appointmentsPending: number
  appointmentsCompleted: number
  appointmentsCancelled: number
  totalReviews: number
  averageRating: number
  topDoctors: {
    doctorId: number
    doctorName: string
    averageRating: number
    reviewsCount: number
  }[]
}
