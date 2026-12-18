import type { Doctor } from './doctor'

export interface Appointment {
  id: number
  doctor: Doctor
  dateTime: string
}

export interface Slot {
  dateTime: string
  available: boolean
}

export interface DoctorAppointment {
  id: number
  patientId: number
  patientName: string
  patientPhone?: string | null
  dateTime: string
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'
  serviceId?: number | null
  serviceName?: string | null
  hasMedicalRecord: boolean
}

export interface PatientAppointment {
  id: number
  doctorId: number
  doctorName: string
  doctorSpecialization: string
  doctorCabinet?: string | null
  dateTime: string
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'
  hasMedicalRecord: boolean
}

export interface AdminAppointment {
  id: number
  patientName: string
  patientEmail: string
  doctorName: string
  dateTime: string
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'
  createdAt: string
}
