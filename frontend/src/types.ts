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
}

export interface Appointment {
  id: number
  doctor: Doctor
  dateTime: string
}