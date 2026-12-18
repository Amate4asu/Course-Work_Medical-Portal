import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import DoctorSchedulePage from './DoctorSchedulePage'

const mockApi = vi.hoisted(() => ({ get: vi.fn(), put: vi.fn() }))

vi.mock('../../api/client', () => ({ default: mockApi }))
vi.mock('../../components/Header', () => ({ default: () => null }))

describe('DoctorSchedulePage', () => {
  beforeEach(() => {
    mockApi.get.mockReset().mockResolvedValue({
      data: [{
        id: 5,
        weekday: 'MONDAY',
        startTime: '09:00:00',
        endTime: '12:00:00',
        slotDuration: 30
      }]
    })
    mockApi.put.mockReset().mockResolvedValue({ data: [] })
  })

  it('loads existing intervals, adds a weekday, and saves the full schedule', async () => {
    render(
      <MemoryRouter>
        <DoctorSchedulePage />
      </MemoryRouter>
    )

    expect(await screen.findByDisplayValue('09:00')).toBeTruthy()
    const tuesday = screen.getByRole('heading', { name: 'Вторник' }).closest('.form-card')
    if (!(tuesday instanceof HTMLElement)) throw new Error('Tuesday schedule panel was not rendered')
    fireEvent.click(within(tuesday).getByRole('button', { name: '+ интервал' }))
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить расписание' }))

    expect(await screen.findByText('Расписание сохранено')).toBeTruthy()
    expect(mockApi.put).toHaveBeenCalledWith('/doctor/schedule', {
      slots: [
        {
          weekday: 'MONDAY',
          startTime: '09:00',
          endTime: '12:00',
          slotDuration: 30
        },
        {
          weekday: 'TUESDAY',
          startTime: '09:00',
          endTime: '13:00',
          slotDuration: 30
        }
      ]
    })
  })

  it('shows an error when the schedule cannot be loaded', async () => {
    mockApi.get.mockRejectedValue(new Error('network error'))
    render(
      <MemoryRouter>
        <DoctorSchedulePage />
      </MemoryRouter>
    )

    expect(await screen.findByText('Не удалось загрузить расписание')).toBeTruthy()
  })

  it('shows the server validation error when saving fails', async () => {
    mockApi.put.mockRejectedValue({
      response: { data: { error: 'Интервалы пересекаются' } }
    })
    render(
      <MemoryRouter>
        <DoctorSchedulePage />
      </MemoryRouter>
    )
    const monday = screen.getByRole('heading', { name: 'Понедельник' }).closest('.form-card')
    if (!(monday instanceof HTMLElement)) throw new Error('Monday schedule panel was not rendered')
    fireEvent.click(within(monday).getByRole('button', { name: '+ интервал' }))
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить расписание' }))

    expect(await screen.findByText('Интервалы пересекаются')).toBeTruthy()
  })
})
