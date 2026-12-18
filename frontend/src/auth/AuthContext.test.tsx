import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider, useAuth } from './AuthContext'

const mockApi = vi.hoisted(() => ({ post: vi.fn() }))

vi.mock('../api/client', () => ({ default: mockApi }))

function AuthControls() {
  const { user, login, logout } = useAuth()
  return (
    <>
      <p>{user?.email ?? 'anonymous'}</p>
      <button onClick={() => void login('patient@test.local', 'patient-password')}>Log in</button>
      <button onClick={logout}>Log out</button>
    </>
  )
}

describe('AuthProvider', () => {
  beforeEach(() => {
    localStorage.clear()
    mockApi.post.mockReset().mockResolvedValue({
      data: {
        token: 'test-token',
        userId: 15,
        email: 'patient@test.local',
        firstName: 'Иван',
        lastName: 'Пациентов',
        role: 'PATIENT',
        mustChangePassword: false
      }
    })
  })

  it('persists authenticated user data and clears it on logout', async () => {
    render(
      <AuthProvider>
        <AuthControls />
      </AuthProvider>
    )

    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByText('patient@test.local')).toBeTruthy()
    expect(mockApi.post).toHaveBeenCalledWith('/auth/login', {
      email: 'patient@test.local',
      password: 'patient-password'
    })
    expect(localStorage.getItem('token')).toBe('test-token')
    expect(JSON.parse(localStorage.getItem('user') ?? '{}').role).toBe('PATIENT')

    fireEvent.click(screen.getByRole('button', { name: 'Log out' }))

    expect(screen.getByText('anonymous')).toBeTruthy()
    expect(localStorage.getItem('token')).toBeNull()
    expect(localStorage.getItem('user')).toBeNull()
  })
})
