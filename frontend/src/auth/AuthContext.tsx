import { createContext, useContext, useState, type ReactNode } from 'react'
import api from '../api/client'
import type { AuthResponse, AuthUser } from '../types'

interface AuthContextValue {
  user: AuthUser | null
  login: (email: string, password: string) => Promise<AuthResponse>
  register: (payload: {
    email: string; password: string; firstName: string;
    lastName: string; middleName?: string; phone: string;
  }) => Promise<AuthResponse>
  changePassword: (currentPassword: string, newPassword: string) => Promise<AuthResponse>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const raw = localStorage.getItem('user')
    const token = localStorage.getItem('token')
    if (!raw || !token) {
      localStorage.removeItem('user')
      localStorage.removeItem('token')
      return null
    }
    return JSON.parse(raw) as AuthUser
  })

  const persist = (data: AuthResponse) => {
    localStorage.setItem('token', data.token)
    const u: AuthUser = {
      userId: data.userId,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role,
      mustChangePassword: data.mustChangePassword
    }
    localStorage.setItem('user', JSON.stringify(u))
    setUser(u)
  }

  const login = async (email: string, password: string) => {
    const { data } = await api.post<AuthResponse>('/auth/login', { email, password })
    persist(data)
    return data
  }

  const register = async (payload: {
    email: string; password: string; firstName: string;
    lastName: string; middleName?: string; phone: string;
  }) => {
    const { data } = await api.post<AuthResponse>('/auth/register', payload)
    persist(data)
    return data
  }

  const changePassword = async (currentPassword: string, newPassword: string) => {
    const { data } = await api.post<AuthResponse>('/auth/change-password', {
      currentPassword, newPassword
    })
    persist(data)
    return data
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, changePassword, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}