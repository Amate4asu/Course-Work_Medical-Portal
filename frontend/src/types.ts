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