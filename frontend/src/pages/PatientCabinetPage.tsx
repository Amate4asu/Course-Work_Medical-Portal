import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import Header from '../components/Header'
import type { PatientAppointment, PatientMedicalRecord } from '../types'

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Ожидает подтверждения',
  CONFIRMED: 'Подтверждён',
  COMPLETED: 'Завершён',
  CANCELLED: 'Отменён'
}

export default function PatientCabinetPage() {
  const [tab, setTab] = useState<'appointments' | 'records'>('appointments')
  const [appointments, setAppointments] = useState<PatientAppointment[]>([])
  const [records, setRecords] = useState<PatientMedicalRecord[]>([])
  const [error, setError] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)

  const loadAppointments = () => {
    api.get<PatientAppointment[]>('/patient/appointments')
      .then(r => setAppointments(r.data))
      .catch(() => setError('Не удалось загрузить записи'))
  }
  const loadRecords = () => {
    api.get<PatientMedicalRecord[]>('/patient/medical-records')
      .then(r => setRecords(r.data))
      .catch(() => setError('Не удалось загрузить медкарту'))
  }

  useEffect(() => { loadAppointments(); loadRecords() }, [])

  const cancel = async (id: number) => {
    setError(null); setMsg(null)
    try {
      await api.post(`/patient/appointments/${id}/cancel`)
      setMsg('Запись отменена')
      loadAppointments()
    } catch (e: any) {
      setError(e.response?.data?.error || 'Ошибка отмены')
    }
  }

  return (
    <>
      <Header />
      <div className="container">
        <h2>Личный кабинет пациента</h2>
        <p><Link to="/booking">+ Новая запись</Link></p>

        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <button className={`btn ${tab === 'appointments' ? '' : 'btn-outline'}`}
                  onClick={() => setTab('appointments')}>Мои записи</button>
          <button className={`btn ${tab === 'records' ? '' : 'btn-outline'}`}
                  onClick={() => setTab('records')}>Моя медкарта</button>
        </div>

        {msg && <p className="alert-success">{msg}</p>}
        {error && <p className="error">{error}</p>}

        {tab === 'appointments' && (
          <div className="catalog-grid">
            {appointments.map(a => (
              <div key={a.id} className="doctor-card">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <h3>{new Date(a.dateTime).toLocaleString()}</h3>
                  <span className="spec">{STATUS_LABEL[a.status]}</span>
                </div>
                <p><b>Врач:</b> {a.doctorName}</p>
                <p><b>Специальность:</b> {a.doctorSpecialization}</p>
                {a.doctorCabinet && <p><b>Кабинет:</b> {a.doctorCabinet}</p>}
                {(a.status === 'PENDING' || a.status === 'CONFIRMED') && (
                  <button className="btn btn-danger" onClick={() => cancel(a.id)}>Отменить</button>
                )}
              </div>
            ))}
            {appointments.length === 0 && <p style={{ color: 'var(--muted)' }}>Записей нет</p>}
          </div>
        )}

        {tab === 'records' && (
          <div className="catalog-grid">
            {records.map(r => (
              <div key={r.id} className="doctor-card">
                <h3>{new Date(r.createdAt).toLocaleDateString()}</h3>
                <p><b>Врач:</b> {r.doctorName}</p>
                <p><b>Диагноз:</b> {r.diagnosis}</p>
                {r.prescription && <p><b>Назначения:</b> {r.prescription}</p>}
                {r.recommendations && <p><b>Рекомендации:</b> {r.recommendations}</p>}
              </div>
            ))}
            {records.length === 0 && <p style={{ color: 'var(--muted)' }}>Медкарта пуста</p>}
          </div>
        )}
      </div>
    </>
  )
}