import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import PatientCabinetPage from './PatientCabinetPage'

const mockApi = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }))

vi.mock('../../api/client', () => ({
  default: mockApi,
  getApiErrorMessage: (_error: unknown, fallback: string) => fallback
}))
vi.mock('../../components/Header', () => ({ default: () => null }))

describe('PatientCabinetPage reviews', () => {
  beforeEach(() => {
    mockApi.get.mockReset()
    mockApi.post.mockReset().mockResolvedValue({ data: {} })
    mockApi.get.mockImplementation((url: string) => {
      if (url === '/patient/appointments') {
        return Promise.resolve({
          data: [
            {
              id: 41,
              doctorName: 'Петров Иван',
              doctorSpecialization: 'Терапевт',
              dateTime: '2026-12-17T09:00:00',
              status: 'COMPLETED',
              hasMedicalRecord: true
            },
            {
              id: 42,
              doctorName: 'Сидоров Пётр',
              doctorSpecialization: 'Хирург',
              dateTime: '2026-12-19T09:00:00',
              status: 'PENDING',
              hasMedicalRecord: false
            }
          ]
        })
      }
      if (url === '/patient/medical-records' || url === '/patient/reviews') {
        return Promise.resolve({ data: [] })
      }
      return Promise.reject(new Error(`Unexpected request: ${url}`))
    })
  })

  it('allows a review only for a completed appointment and submits it', async () => {
    render(
      <MemoryRouter>
        <PatientCabinetPage />
      </MemoryRouter>
    )

    const reviewButtons = await screen.findAllByRole('button', { name: 'Оставить отзыв' })
    expect(reviewButtons).toHaveLength(1)
    fireEvent.click(reviewButtons[0])

    expect(screen.getByRole('dialog')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Текст отзыва'), {
      target: { value: 'Спасибо за приём' }
    })
    fireEvent.click(screen.getByRole('button', { name: 'Отправить' }))

    expect(await screen.findByText('Отзыв отправлен')).toBeTruthy()
    expect(mockApi.post).toHaveBeenCalledWith('/reviews', {
      appointmentId: 41,
      rating: 5,
      text: 'Спасибо за приём'
    })
  })
})
