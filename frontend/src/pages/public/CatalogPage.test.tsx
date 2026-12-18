import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import CatalogPage from './CatalogPage'

const mockApi = vi.hoisted(() => ({ get: vi.fn() }))

vi.mock('../../api/client', () => ({ default: mockApi }))
vi.mock('../../auth/AuthContext', () => ({
  useAuth: () => ({ user: null })
}))

const doctors = [
  { id: 1, firstName: 'Иван', lastName: 'Иванов', specialization: 'Терапевт' },
  { id: 2, firstName: 'Пётр', lastName: 'Петров', specialization: 'Хирург' }
]

describe('CatalogPage doctor reviews', () => {
  beforeEach(() => {
    mockApi.get.mockReset()
    mockApi.get.mockImplementation((url: string) => {
      if (url === '/doctors') return Promise.resolve({ data: doctors })
      if (url.endsWith('/rating')) {
        return Promise.resolve({ data: { average: 0, count: 0 } })
      }
      if (url === '/doctors/1/reviews') {
        return Promise.resolve({
          data: [{
            id: 11,
            doctorId: 1,
            appointmentId: 101,
            patientName: 'Пациент 1',
            rating: 5,
            text: 'Отзыв первого врача',
            published: true,
            createdAt: '2026-12-18T10:00:00'
          }]
        })
      }
      if (url === '/doctors/2/reviews') {
        return Promise.resolve({
          data: [{
            id: 22,
            doctorId: 2,
            appointmentId: 202,
            patientName: 'Пациент 2',
            rating: 4,
            text: 'Отзыв второго врача',
            published: true,
            createdAt: '2026-12-18T11:00:00'
          }]
        })
      }
      if (url === '/notifications/unread-count') {
        return Promise.resolve({ data: { count: 0 } })
      }
      return Promise.reject(new Error(`Unexpected request: ${url}`))
    })
  })

  it('shows reviews for only the selected doctor', async () => {
    render(
      <MemoryRouter>
        <CatalogPage />
      </MemoryRouter>
    )

    const reviewButtons = await screen.findAllByRole('button', { name: 'Отзывы' })
    fireEvent.click(reviewButtons[0])

    expect(await screen.findByText('Отзыв первого врача')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Отзывы о враче Иванов Иван' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Закрыть' }))

    fireEvent.click(screen.getAllByRole('button', { name: 'Отзывы' })[1])
    expect(await screen.findByText('Отзыв второго врача')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Отзывы о враче Петров Пётр' })).toBeTruthy()
    expect(screen.queryByText('Отзыв первого врача')).toBeNull()
  })
})
