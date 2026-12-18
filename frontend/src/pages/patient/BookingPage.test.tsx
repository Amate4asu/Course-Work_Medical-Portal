import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import BookingPage from './BookingPage'

const mockApi = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }))

vi.mock('../../api/client', () => ({
  default: mockApi,
  getApiErrorMessage: (error: { response?: { data?: { error?: string } } }, fallback: string) =>
    error.response?.data?.error ?? fallback
}))
vi.mock('../../auth/AuthContext', () => ({
  useAuth: () => ({ user: { role: 'PATIENT' } })
}))

describe('BookingPage', () => {
  beforeEach(() => {
    mockApi.get.mockReset()
    mockApi.post.mockReset().mockResolvedValue({ data: {} })
    mockApi.get.mockImplementation((url: string) => {
      if (url === '/services') return Promise.resolve({ data: [] })
      if (url === '/doctors') {
        return Promise.resolve({
          data: [{ id: 7, firstName: 'Иван', lastName: 'Петров', specialization: 'Терапевт' }]
        })
      }
      if (url === '/doctors/7/slots') {
        return Promise.resolve({
          data: [
            { dateTime: '2099-03-10T09:00:00', available: true },
            { dateTime: '2099-03-10T09:30:00', available: false }
          ]
        })
      }
      return Promise.reject(new Error(`Unexpected request: ${url}`))
    })
  })

  it('submits the selected available slot and shows confirmation', async () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/booking?doctor=7']}>
        <BookingPage />
      </MemoryRouter>
    )
    const dateInput = container.querySelector('input[type="date"]')
    if (!dateInput) throw new Error('Booking date input was not rendered')
    fireEvent.change(dateInput, { target: { value: '2099-03-10' } })

    fireEvent.click(await screen.findByRole('button', { name: '09:00' }))
    expect(screen.getByRole('button', { name: '09:30' }).hasAttribute('disabled')).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Записаться' }))

    expect(await screen.findByRole('heading', { name: 'Запись создана' })).toBeTruthy()
    expect(mockApi.post).toHaveBeenCalledWith('/appointments', {
      doctorId: 7,
      dateTime: '2099-03-10T09:00:00'
    })
  })

  it('shows the server conflict when the selected slot was taken meanwhile', async () => {
    mockApi.post.mockRejectedValue({
      isAxiosError: true,
      response: { status: 409, data: { error: 'Слот уже занят' } }
    })
    const { container } = render(
      <MemoryRouter initialEntries={['/booking?doctor=7']}>
        <BookingPage />
      </MemoryRouter>
    )
    const dateInput = container.querySelector('input[type="date"]')
    if (!dateInput) throw new Error('Booking date input was not rendered')
    fireEvent.change(dateInput, { target: { value: '2099-03-10' } })
    fireEvent.click(await screen.findByRole('button', { name: '09:00' }))
    fireEvent.click(screen.getByRole('button', { name: 'Записаться' }))

    expect(await screen.findByText('Слот уже занят')).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Запись создана' })).toBeNull()
    await waitFor(() => expect(mockApi.post).toHaveBeenCalledTimes(1))
  })
})
