import type { Service } from './service'

export interface Doctor {
  id: number
  firstName: string
  lastName: string
  middleName?: string | null
  specialization: string
  phone?: string | null
  cabinet?: string | null
  services?: Service[]
}

export interface DoctorRating {
  average: number
  count: number
}
