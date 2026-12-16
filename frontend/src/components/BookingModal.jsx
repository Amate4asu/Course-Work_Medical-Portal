import { useState } from 'react'
import api from '../api/client'

export default function BookingModal({ doctor, onClose, onBooked }) {
  const [dateTime, setDateTime] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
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
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка записи')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div style={{ background: '#fff', padding: 24, borderRadius: 8, minWidth: 320 }}>
        <h3>Запись к {doctor.lastName} {doctor.firstName}</h3>
        <form onSubmit={submit}>
          <input type="datetime-local" value={dateTime}
                 onChange={(e) => setDateTime(e.target.value)} />
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <div style={{ marginTop: 12 }}>
            <button type="submit" disabled={loading || !dateTime}>
              {loading ? 'Отправка...' : 'Записаться'}
            </button>
            <button type="button" onClick={onClose} style={{ marginLeft: 8 }}>Отмена</button>
          </div>
        </form>
      </div>
    </div>
  )
}