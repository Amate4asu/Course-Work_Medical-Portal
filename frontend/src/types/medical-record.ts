export interface MedicalRecord {
  id: number
  appointmentId: number
  patientId: number
  patientName: string
  doctorName: string
  complaints?: string | null
  anamnesis?: string | null
  objectiveStatus?: string | null
  diagnosis: string
  prescription?: string | null
  recommendations?: string | null
  createdAt: string
}

export interface PatientMedicalRecord {
  id: number
  appointmentId: number
  doctorName: string
  diagnosis: string
  prescription?: string | null
  recommendations?: string | null
  complaints?: string | null
  anamnesis?: string | null
  objectiveStatus?: string | null
  createdAt: string
}
