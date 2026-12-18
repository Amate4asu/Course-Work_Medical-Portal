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
