import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ChangePasswordPage from './ChangePasswordPage'
import LoginPage from './LoginPage'
import RegisterPage from './RegisterPage'

const mockAuth = vi.hoisted(() => ({
  login: vi.fn(),
  register: vi.fn(),
  changePassword: vi.fn()
}))

vi.mock('../../auth/AuthContext', () => ({ useAuth: () => mockAuth }))
vi.mock('../../components/Header', () => ({ default: () => null }))
vi.mock('../../api/client', () => ({
  getApiErrorMessage: (
    error: { response?: { data?: { error?: string } } },
    fallback: string
  ) => error.response?.data?.error ?? fallback
}))

function renderAuthRoute(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/change-password" element={<ChangePasswordPage />} />
        <Route path="/" element={<p>Авторизация завершена</p>} />
      </Routes>
    </MemoryRouter>
  )
}

describe('authentication pages', () => {
  beforeEach(() => {
    mockAuth.login.mockReset().mockResolvedValue({})
    mockAuth.register.mockReset().mockResolvedValue({})
    mockAuth.changePassword.mockReset().mockResolvedValue({})
  })

  it('submits login credentials and navigates after success', async () => {
    renderAuthRoute('/login')
    fireEvent.change(screen.getByPlaceholderText('Email'), {
      target: { value: 'patient@test.local' }
    })
    fireEvent.change(screen.getByPlaceholderText('Пароль'), {
      target: { value: 'patient-password' }
    })
    fireEvent.click(screen.getByRole('button', { name: 'Войти' }))

    expect(await screen.findByText('Авторизация завершена')).toBeTruthy()
    expect(mockAuth.login).toHaveBeenCalledWith('patient@test.local', 'patient-password')
  })

  it('shows the server error on unsuccessful login', async () => {
    mockAuth.login.mockRejectedValue({
      response: { data: { error: 'Неверный email или пароль' } }
    })
    renderAuthRoute('/login')
    fireEvent.change(screen.getByPlaceholderText('Email'), {
      target: { value: 'patient@test.local' }
    })
    fireEvent.change(screen.getByPlaceholderText('Пароль'), {
      target: { value: 'wrong-password' }
    })
    fireEvent.click(screen.getByRole('button', { name: 'Войти' }))

    expect(await screen.findByText('Неверный email или пароль')).toBeTruthy()
  })

  it('submits patient registration and navigates after success', async () => {
    renderAuthRoute('/register')
    fireEvent.change(screen.getByPlaceholderText('Фамилия'), { target: { value: 'Иванов' } })
    fireEvent.change(screen.getByPlaceholderText('Имя'), { target: { value: 'Иван' } })
    fireEvent.change(screen.getByPlaceholderText('Отчество (необязательно)'), {
      target: { value: 'Иванович' }
    })
    fireEvent.change(screen.getByPlaceholderText('Email'), {
      target: { value: 'new-patient@test.local' }
    })
    fireEvent.change(screen.getByPlaceholderText('Телефон'), {
      target: { value: '+7-900-000-00-01' }
    })
    fireEvent.change(screen.getByPlaceholderText('Пароль'), {
      target: { value: 'patient-password' }
    })
    fireEvent.click(screen.getByRole('button', { name: 'Зарегистрироваться' }))

    expect(await screen.findByText('Авторизация завершена')).toBeTruthy()
    expect(mockAuth.register).toHaveBeenCalledWith({
      email: 'new-patient@test.local',
      password: 'patient-password',
      firstName: 'Иван',
      lastName: 'Иванов',
      middleName: 'Иванович',
      phone: '+7-900-000-00-01'
    })
  })

  it('shows a registration error without leaving the form', async () => {
    mockAuth.register.mockRejectedValue({
      response: { data: { error: 'Email уже занят' } }
    })
    renderAuthRoute('/register')
    fireEvent.click(screen.getByRole('button', { name: 'Зарегистрироваться' }))

    expect(await screen.findByText('Email уже занят')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Регистрация пациента' })).toBeTruthy()
  })

  it('submits the temporary and new passwords', async () => {
    renderAuthRoute('/change-password')
    fireEvent.change(screen.getByPlaceholderText('Текущий (временный) пароль'), {
      target: { value: 'temporary-password' }
    })
    fireEvent.change(screen.getByPlaceholderText('Новый пароль'), {
      target: { value: 'permanent-password' }
    })
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }))

    expect(await screen.findByText('Авторизация завершена')).toBeTruthy()
    expect(mockAuth.changePassword).toHaveBeenCalledWith(
      'temporary-password',
      'permanent-password'
    )
  })

  it('keeps the password form visible when the current password is rejected', async () => {
    mockAuth.changePassword.mockRejectedValue({
      response: { data: { error: 'Неверный текущий пароль' } }
    })
    renderAuthRoute('/change-password')
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }))

    expect(await screen.findByText('Неверный текущий пароль')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Смена пароля' })).toBeTruthy()
  })
})
