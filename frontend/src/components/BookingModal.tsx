import { useState, type FormEvent } from 'react'
import api from '../api/client'
import type { Doctor } from '../types'

interface Props {
  doctor: Doctor
  onClose: () => void
  onBooked: () => void
}

export default function BookingModal({ doctor, onClose, onBooked }: Props) {
  const [dateTime, setDateTime] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await api.post('/appointments', {
        doctorId: doctor.id,
        dateTime: dateTime.length === 16 ? `${dateTime}:00` : dateTime
      })
      onBooked()
      onClose()
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка записи')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Запись к {doctor.lastName} {doctor.firstName}</h3>
        <form onSubmit={submit}>
          <input type="datetime-local" value={dateTime}
                 onChange={(e) => setDateTime(e.target.value)} />
          {error && <p className="error">{error}</p>}
          <div className="modal-actions">
            <button type="submit" className="btn" disabled={loading || !dateTime}>
              {loading ? 'Отправка...' : 'Записаться'}
            </button>
            <button type="button" className="btn btn-outline" onClick={onClose}>Отмена</button>
          </div>
        </form>
      </div>
    </div>
  )
}