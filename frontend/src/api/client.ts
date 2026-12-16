import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

interface ApiErrorResponse {
  error?: unknown
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return fallback
  }

  const message = error.response?.data?.error
  return typeof message === 'string' && message ? message : fallback
}

export default api