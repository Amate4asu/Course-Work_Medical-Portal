import { createContext, useContext, useState, type ReactNode } from 'react'
import api from '../api/client'
import type { AuthResponse, AuthUser } from '../types'

interface AuthContextValue {
  user: AuthUser | null
  login: (username: string, password: string) => Promise<AuthResponse>
  register: (username: string, password: string) => Promise<AuthResponse>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function isAuthUser(value: unknown): value is AuthUser {
  if (typeof value !== 'object' || value === null || !('username' in value) || !('role' in value)) {
    return false
  }

  return (
    typeof value.username === 'string' &&
    (value.role === 'PATIENT' || value.role === 'DOCTOR' || value.role === 'ADMIN')
  )
}

function loadStoredUser(): AuthUser | null {
  const raw = localStorage.getItem('user')
  if (raw === null) {
    return null
  }

  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch (error) {
    console.warn('Stored user data is invalid; clearing the saved session.', error)
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    return null
  }

  if (!isAuthUser(value)) {
    console.warn('Stored user data has an invalid shape; clearing the saved session.')
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    return null
  }

  return value
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(loadStoredUser)

  const persist = (data: AuthResponse) => {
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify({ username: data.username, role: data.role }))
    setUser({ username: data.username, role: data.role })
  }

  const login = async (username: string, password: string) => {
    const { data } = await api.post<AuthResponse>('/auth/login', { username, password })
    persist(data)
    return data
  }

  const register = async (username: string, password: string) => {
    const { data } = await api.post<AuthResponse>('/auth/register', { username, password })
    persist(data)
    return data
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}