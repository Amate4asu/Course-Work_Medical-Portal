export type Role = 'PATIENT' | 'DOCTOR' | 'ADMIN'

export interface AuthResponse {
  token: string
  userId: number
  email: string
  firstName: string
  lastName: string
  role: Role
  mustChangePassword: boolean
}

export interface AuthUser {
  userId: number
  email: string
  firstName: string
  lastName: string
  role: Role
  mustChangePassword: boolean
}

export interface Doctor {
  id: number
  firstName: string
  lastName: string
  middleName?: string | null
  specialization: string
  phone?: string | null
  cabinet?: string | null
  services?: Service[]
}

export interface Appointment {
  id: number
  doctor: Doctor
  dateTime: string
}

export interface Category {
  id: number
  name: string
}

export interface Service {
  id: number
  name: string
  description?: string | null
  price: number
  durationMin: number
  categoryId: number
  categoryName: string
}

export type Weekday =
  | 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY'
  | 'FRIDAY' | 'SATURDAY' | 'SUNDAY'

export interface ScheduleSlot {
  id: number
  weekday: Weekday
  startTime: string
  endTime: string
  slotDuration: number
}

export interface Slot {
  dateTime: string
  available: boolean
}

export interface DoctorAppointment {
  id: number
  patientId: number
  patientName: string
  patientPhone?: string | null
  dateTime: string
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'
  serviceId?: number | null
  serviceName?: string | null
  hasMedicalRecord: boolean
}

export interface MedicalRecord {
  id: number
  appointmentId: number
  patientId: number
  patientName: string
  doctorName: string
  complaints?: string | null
  anamnesis?: string | null
  objectiveStatus?: string | null
  diagnosis: string
  prescription?: string | null
  recommendations?: string | null
  createdAt: string
}

export interface PatientAppointment {
  id: number
  doctorId: number
  doctorName: string
  doctorSpecialization: string
  doctorCabinet?: string | null
  dateTime: string
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'
  hasMedicalRecord: boolean
}

export interface PatientMedicalRecord {
  id: number
  appointmentId: number
  doctorName: string
  diagnosis: string
  prescription?: string | null
  recommendations?: string | null
  complaints?: string | null
  anamnesis?: string | null
  objectiveStatus?: string | null
  createdAt: string
}

export interface Notification {
  id: number
  type: string
  title: string
  body: string
  read: boolean
  createdAt: string
}

export interface Review {
  id: number
  doctorId: number
  appointmentId: number
  patientName: string
  rating: number
  text?: string | null
  published: boolean
  createdAt: string
}

export interface DoctorRating {
  average: number
  count: number
}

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

export interface AdminAppointment {
  id: number
  patientName: string
  patientEmail: string
  doctorName: string
  dateTime: string
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'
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
  topDoctors: { doctorId: number; doctorName: string; averageRating: number; reviewsCount: number }[]
}