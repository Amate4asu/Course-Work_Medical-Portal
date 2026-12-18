import axios from 'axios'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import api, { getApiErrorMessage } from '../../api/client'
import Header from '../../components/Header'
import { useAuth } from '../../auth/AuthContext'
import type { Doctor, Service, Slot } from '../../types'

export default function BookingPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [services, setServices] = useState<Service[]>([])
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null)
  const [selectedDoctorId, setSelectedDoctorId] = useState<number | null>(
    searchParams.get('doctor') ? Number(searchParams.get('doctor')) : null
  )
  const [date, setDate] = useState<string>('')
  const [slots, setSlots] = useState<Slot[]>([])
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api.get<Service[]>('/services').then(r => setServices(r.data))
    api.get<Doctor[]>('/doctors').then(r => setDoctors(r.data))
  }, [])

  useEffect(() => {
    let active = true
    if (!selectedDoctorId || !date) return

    api.get<Slot[]>(`/doctors/${selectedDoctorId}/slots`, { params: { date } })
      .then(r => {
        if (active) setSlots(r.data)
      })
      .catch(() => {
        if (active) setError('Не удалось загрузить слоты')
      })

    return () => { active = false }
  }, [selectedDoctorId, date])

  const filteredDoctors = useMemo(() => {
    if (!selectedServiceId) return doctors
    return doctors.filter(d => d.services?.some(s => s.id === selectedServiceId))
  }, [doctors, selectedServiceId])

  const submit = async () => {
    if (!user) { navigate('/login'); return }
    if (!selectedDoctorId || !selectedSlot || submitting) return
    setError(null)
    setSubmitting(true)
    try {
      await api.post('/appointments', {
        doctorId: selectedDoctorId,
        dateTime: selectedSlot
      })
      setDone(true)
    } catch (e: unknown) {
      if (axios.isAxiosError(e) && e.response?.status === 403) {
        setError('Сервер отклонил запрос (403). Проверьте личный кабинет: запись могла сохраниться. Не повторяйте запрос, пока не проверите список записей.')
        return
      }
      setError(getApiErrorMessage(e, 'Ошибка записи'))
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <>
        <Header />
        <div className="container">
          <div className="form-card">
            <h2>Запись создана</h2>
            <p>Статус: ожидает подтверждения врачом.</p>
            <button className="btn" onClick={() => navigate('/patient')}>В личный кабинет</button>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Header />
      <div className="container">
        <h2>Онлайн-запись</h2>

        <div className="form-card" style={{ maxWidth: 560, margin: '12px 0' }}>
          <h3>1. Услуга</h3>
          <select
            value={selectedServiceId ?? ''}
            onChange={e => {
              const v = e.target.value
              setSelectedServiceId(v ? Number(v) : null)
              setSelectedDoctorId(null)
              setSelectedSlot(null)
              setSlots([])
              setError(null)
            }}
            style={{ width: '100%', padding: 10, borderRadius: 8 }}
          >
            <option value="">Любая / не выбрана</option>
            {services.map(s => (
              <option key={s.id} value={s.id}>{s.name} — {s.price} ₽</option>
            ))}
          </select>
        </div>

        <div className="form-card" style={{ maxWidth: 560, margin: '12px 0' }}>
          <h3>2. Врач</h3>
          <select
            value={selectedDoctorId ?? ''}
            onChange={e => {
              setSelectedDoctorId(e.target.value ? Number(e.target.value) : null)
              setSelectedSlot(null)
              setSlots([])
              setError(null)
            }}
            style={{ width: '100%', padding: 10, borderRadius: 8 }}
          >
            <option value="">Выберите врача</option>
            {filteredDoctors.map(d => (
              <option key={d.id} value={d.id}>
                {d.lastName} {d.firstName} — {d.specialization}
              </option>
            ))}
          </select>
        </div>

        <div className="form-card" style={{ maxWidth: 560, margin: '12px 0' }}>
          <h3>3. Дата и время</h3>
          <input type="date" value={date}
                 onChange={e => {
                   setDate(e.target.value)
                   setSelectedSlot(null)
                   setSlots([])
                   setError(null)
                 }} />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {slots.map(s => (
              <button
                key={s.dateTime}
                className={`btn ${selectedSlot === s.dateTime ? '' : 'btn-outline'}`}
                disabled={!s.available}
                onClick={() => setSelectedSlot(s.dateTime)}
              >
                {s.dateTime.slice(11, 16)}
              </button>
            ))}
            {date && slots.length === 0 && (
              <p style={{ color: 'var(--muted)' }}>Нет слотов на выбранную дату</p>
            )}
          </div>
        </div>

        {error && <p className="error">{error}</p>}

        <button className="btn" disabled={!selectedDoctorId || !selectedSlot || submitting}
                onClick={submit}>
          {submitting ? 'Отправка...' : 'Записаться'}
        </button>
      </div>
    </>
  )
}