import { useEffect, useState } from 'react'
import api from '../api/client'
import BookingModal from '../components/BookingModal'
import { useAuth } from '../auth/AuthContext'
import { useNavigate } from 'react-router-dom'
import type { Doctor } from '../types'

export default function CatalogPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<Doctor | null>(null)
  const [bookedMsg, setBookedMsg] = useState<string | null>(null)
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    api.get<Doctor[]>('/doctors')
      .then((res) => setDoctors(res.data))
      .catch(() => setError('Не удалось загрузить каталог'))
  }, [])

  const onBookClick = (doctor: Doctor) => {
    if (!user) {
      navigate('/login')
      return
    }
    setSelected(doctor)
  }

  return (
    <div style={{ maxWidth: 800, margin: '40px auto' }}>
      <h2>Каталог врачей</h2>
      {bookedMsg && <p style={{ color: 'green' }}>{bookedMsg}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <div style={{ display: 'grid', gap: 12 }}>
        {doctors.map((d) => (
          <div key={d.id} style={{ border: '1px solid #ccc', padding: 12, borderRadius: 6 }}>
            <h3>{d.lastName} {d.firstName}</h3>
            <p>{d.specialization}</p>
            <button onClick={() => onBookClick(d)}>Записаться</button>
          </div>
        ))}
      </div>
      {selected && (
        <BookingModal
          doctor={selected}
          onClose={() => setSelected(null)}
          onBooked={() => setBookedMsg('Вы успешно записаны!')}
        />
      )}
    </div>
  )
}