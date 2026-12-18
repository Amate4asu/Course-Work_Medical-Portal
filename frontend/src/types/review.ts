export interface Review {
  id: number
  doctorId: number
  appointmentId: number
  patientName: string
  rating: number
  text?: string | null
  published: boolean
  createdAt: string
}
