import { useEffect, useState } from 'react'
import api from '../api/client'
import BookingModal from '../components/BookingModal'
import Header from '../components/Header'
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
    if (!user) { navigate('/login'); return }
    setSelected(doctor)
  }

  return (
    <>
      <Header />
      <div className="container">
        <h2>Каталог врачей</h2>
        {bookedMsg && <p className="alert-success">{bookedMsg}</p>}
        {error && <p className="error">{error}</p>}
        <div className="catalog-grid">
          {doctors.map((d) => (
            <div key={d.id} className="doctor-card">
              <h3>{d.lastName} {d.firstName} {d.middleName ?? ''}</h3>
              <span className="spec">{d.specialization}</span>
              {d.cabinet && <p style={{ fontSize: 13, color: 'var(--muted)' }}>Кабинет: {d.cabinet}</p>}
              {d.phone && <p style={{ fontSize: 13, color: 'var(--muted)' }}>Тел.: {d.phone}</p>}
              <button className="btn" onClick={() => onBookClick(d)}>Записаться</button>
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
    </>
  )
}