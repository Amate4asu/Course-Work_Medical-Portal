export type Role = 'PATIENT' | 'DOCTOR' | 'ADMIN'

export interface AuthUser {
  username: string
  role: Role
}

export interface AuthResponse {
  token: string
  username: string
  role: Role
}

export interface Doctor {
  id: number
  firstName: string
  lastName: string
  specialization: string
}

export interface Appointment {
  id: number
  doctor: Doctor
  dateTime: string
}