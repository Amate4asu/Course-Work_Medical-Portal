import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AdminServicesPage from './AdminServicesPage'

const mockApi = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn()
}))

vi.mock('../../api/client', () => ({
  default: mockApi,
  getApiErrorMessage: (
    error: { response?: { data?: { error?: string } } },
    fallback: string
  ) => error.response?.data?.error ?? fallback
}))
vi.mock('../../components/Header', () => ({ default: () => null }))

const category = { id: 2, name: 'Диагностика' }
const service = {
  id: 11,
  name: 'УЗИ',
  description: 'Ультразвуковое исследование',
  price: 1200,
  durationMin: 30,
  categoryId: 2,
  categoryName: 'Диагностика'
}

function renderAdminServicesPage() {
  return render(
    <MemoryRouter>
      <AdminServicesPage />
    </MemoryRouter>
  )
}

describe('AdminServicesPage', () => {
  beforeEach(() => {
    mockApi.get.mockReset().mockImplementation((url: string) => {
      if (url === '/categories') return Promise.resolve({ data: [category] })
      if (url === '/services') return Promise.resolve({ data: [service] })
      return Promise.reject(new Error(`Unexpected request: ${url}`))
    })
    mockApi.post.mockReset().mockResolvedValue({ data: {} })
    mockApi.put.mockReset().mockResolvedValue({ data: {} })
    mockApi.delete.mockReset().mockResolvedValue({ data: {} })
  })

  it('loads categories and services for the admin', async () => {
    renderAdminServicesPage()

    expect(await screen.findByRole('heading', { name: 'УЗИ' })).toBeTruthy()
    expect(within(screen.getByRole('list')).getByText('Диагностика')).toBeTruthy()
    expect(mockApi.get).toHaveBeenCalledWith('/categories')
    expect(mockApi.get).toHaveBeenCalledWith('/services')
  })

  it('creates a service with numeric price, duration, and selected category', async () => {
    renderAdminServicesPage()
    await screen.findByRole('heading', { name: 'УЗИ' })
    fireEvent.click(screen.getByTitle('Добавить услугу'))
    fireEvent.change(screen.getByPlaceholderText('Название'), {
      target: { value: 'Рентген' }
    })
    fireEvent.change(screen.getByPlaceholderText('Описание'), {
      target: { value: 'Рентгенография' }
    })
    fireEvent.change(screen.getByPlaceholderText('Цена'), { target: { value: '1500' } })
    fireEvent.change(screen.getByPlaceholderText('Длительность, мин'), {
      target: { value: '20' }
    })
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }))
      await vi.waitFor(() => {
        expect(mockApi.post).toHaveBeenCalledWith('/admin/services', {
          name: 'Рентген',
          description: 'Рентгенография',
          price: 1500,
          durationMin: 20,
          categoryId: 2
        })
      })
    })
  })

  it('deletes a service only after confirmation', async () => {
    const { container } = renderAdminServicesPage()
    const serviceHeading = await screen.findByRole('heading', { name: 'УЗИ' })
    const serviceCard = serviceHeading.closest('.doctor-card')
    if (!(serviceCard instanceof HTMLElement)) throw new Error('Service card was not rendered')
    fireEvent.click(within(serviceCard).getAllByRole('button')[1])

    expect(screen.getByRole('heading', { name: 'Удалить услугу?' })).toBeTruthy()
    expect(mockApi.delete).not.toHaveBeenCalled()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Удалить' }))
      await vi.waitFor(() => expect(mockApi.delete).toHaveBeenCalledWith('/admin/services/11'))
    })
    expect(container.querySelector('.modal')).toBeNull()
  })

  it('shows a conflict when deleting a category that still has services', async () => {
    mockApi.delete.mockRejectedValue({
      response: { data: { error: 'Категория содержит услуги' } }
    })
    renderAdminServicesPage()
    await screen.findByRole('heading', { name: 'УЗИ' })
    fireEvent.click(screen.getByRole('button', { name: 'Удалить категорию Диагностика' }))
    fireEvent.click(screen.getByRole('button', { name: 'Удалить' }))

    expect(await screen.findByText('Категория содержит услуги')).toBeTruthy()
    expect(mockApi.delete).toHaveBeenCalledWith('/admin/categories/2')
  })
})
