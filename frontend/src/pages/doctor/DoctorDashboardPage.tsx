import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/client'
import Header from '../../components/Header'
import type { DoctorAppointment } from '../../types'

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Ожидает',
  CONFIRMED: 'Подтверждён',
  COMPLETED: 'Завершён',
  CANCELLED: 'Отменён'
}

export default function DoctorDashboardPage() {
  const [items, setItems] = useState<DoctorAppointment[]>([])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(() => {
    const params: Record<string, string> = {}
    if (from) params.from = from
    if (to) params.to = to
    api.get<DoctorAppointment[]>('/doctor/appointments', { params })
      .then(r => setItems(r.data))
      .catch(() => setError('Не удалось загрузить приёмы'))
  }, [from, to])

  useEffect(() => { load() }, [load])

  const confirm = async (id: number) => {
    await api.post(`/doctor/appointments/${id}/confirm`)
    load()
  }
  const cancel = async (id: number) => {
    await api.post(`/doctor/appointments/${id}/cancel`)
    load()
  }

  return (
    <>
      <Header />
      <div className="container doctor-dashboard">
        <h2>Кабинет врача</h2>
        <p><Link to="/doctor/schedule">Расписание →</Link></p>

        <div className="form-card doctor-dashboard__filter">
          <div className="doctor-dashboard__filter-fields">
            <label className="doctor-dashboard__date-field">
              С
              <input type="date" value={from} onChange={e => setFrom(e.target.value)} />
            </label>
            <label className="doctor-dashboard__date-field">
              По
              <input type="date" value={to} onChange={e => setTo(e.target.value)} />
            </label>
            <button className="btn" onClick={load}>Фильтр</button>
          </div>
        </div>

        {error && <p className="error">{error}</p>}

        <div className="catalog-grid">
          {items.map(a => (
            <div key={a.id} className="doctor-card doctor-appointment-card">
              <div className="doctor-appointment-card__header">
                <h3>{new Date(a.dateTime).toLocaleString()}</h3>
                <span className="spec">{STATUS_LABEL[a.status]}</span>
              </div>
              <p><b>Пациент:</b> {a.patientName}</p>
              {a.patientPhone && <p><b>Телефон:</b> {a.patientPhone}</p>}
              <div className="doctor-appointment-card__actions">
                {a.status === 'PENDING' && (
                  <button className="btn" onClick={() => confirm(a.id)}>Подтвердить</button>
                )}
                {a.status !== 'COMPLETED' && a.status !== 'CANCELLED' && (
                  <button className="btn btn-danger" onClick={() => cancel(a.id)}>Отменить</button>
                )}
                {(a.status === 'CONFIRMED' || a.status === 'PENDING' || a.hasMedicalRecord) && (
                  <Link className="btn btn-outline" to={`/doctor/appointments/${a.id}`}>
                    {a.hasMedicalRecord ? 'Медкарта' : 'Заполнить ЭМК'}
                  </Link>
                )}
              </div>
            </div>
          ))}
          {items.length === 0 && <p style={{ color: 'var(--muted)' }}>Приёмов нет</p>}
        </div>
      </div>
    </>
  )
}