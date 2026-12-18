import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import DoctorAppointmentPage from './DoctorAppointmentPage'

const mockApi = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }))

vi.mock('../../api/client', () => ({
  default: mockApi,
  getApiErrorMessage: (
    error: { response?: { data?: { error?: string } } },
    fallback: string
  ) => error.response?.data?.error ?? fallback
}))
vi.mock('../../components/Header', () => ({ default: () => null }))

function renderAppointmentPage() {
  return render(
    <MemoryRouter initialEntries={['/doctor/appointments/42']}>
      <Routes>
        <Route path="/doctor/appointments/:id" element={<DoctorAppointmentPage />} />
        <Route path="/doctor" element={<p>Кабинет врача</p>} />
      </Routes>
    </MemoryRouter>
  )
}

describe('DoctorAppointmentPage', () => {
  beforeEach(() => {
    mockApi.get.mockReset().mockResolvedValue({
      data: {
        complaints: 'Боль в горле',
        anamnesis: 'Третий день',
        objectiveStatus: 'Температура 37',
        diagnosis: 'Фарингит',
        prescription: 'Покой',
        recommendations: 'Пить воду'
      }
    })
    mockApi.post.mockReset().mockResolvedValue({ data: {} })
  })

  it('loads a medical record and saves it to complete the appointment', async () => {
    renderAppointmentPage()

    expect(await screen.findByDisplayValue('Фарингит')).toBeTruthy()
    fireEvent.change(screen.getByLabelText(/Диагноз/), {
      target: { value: 'Острый фарингит' }
    })
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить и завершить приём' }))

    expect(await screen.findByText('Медкарта сохранена, приём завершён')).toBeTruthy()
    expect(mockApi.post).toHaveBeenCalledWith(
      '/doctor/appointments/42/medical-record',
      {
        complaints: 'Боль в горле',
        anamnesis: 'Третий день',
        objectiveStatus: 'Температура 37',
        diagnosis: 'Острый фарингит',
        prescription: 'Покой',
        recommendations: 'Пить воду'
      }
    )
  })

  it('does not submit an empty diagnosis and shows a server error', async () => {
    mockApi.get.mockRejectedValue(new Error('medical record not found'))
    mockApi.post.mockRejectedValue({
      response: { data: { error: 'Диагноз обязателен' } }
    })
    renderAppointmentPage()

    const saveButton = screen.getByRole('button', { name: 'Сохранить и завершить приём' })
    expect(saveButton.hasAttribute('disabled')).toBe(true)
    fireEvent.change(screen.getByLabelText(/Диагноз/), { target: { value: 'ОРВИ' } })
    fireEvent.click(saveButton)

    expect(await screen.findByText('Диагноз обязателен')).toBeTruthy()
    expect(mockApi.post).toHaveBeenCalledWith(
      '/doctor/appointments/42/medical-record',
      expect.objectContaining({ diagnosis: 'ОРВИ' })
    )
  })
})
