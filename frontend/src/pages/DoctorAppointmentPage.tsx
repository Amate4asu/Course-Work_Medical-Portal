import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api/client'
import Header from '../components/Header'
import type { MedicalRecord } from '../types'

export default function DoctorAppointmentPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const appointmentId = Number(id)

  const [complaints, setComplaints] = useState('')
  const [anamnesis, setAnamnesis] = useState('')
  const [objectiveStatus, setObjectiveStatus] = useState('')
  const [diagnosis, setDiagnosis] = useState('')
  const [prescription, setPrescription] = useState('')
  const [recommendations, setRecommendations] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get<MedicalRecord>(`/doctor/appointments/${appointmentId}/medical-record`)
      .then(r => {
        const m = r.data
        setComplaints(m.complaints ?? '')
        setAnamnesis(m.anamnesis ?? '')
        setObjectiveStatus(m.objectiveStatus ?? '')
        setDiagnosis(m.diagnosis ?? '')
        setPrescription(m.prescription ?? '')
        setRecommendations(m.recommendations ?? '')
      })
      .catch(() => { /* карта ещё не заполнена */ })
  }, [appointmentId])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null); setMsg(null); setLoading(true)
    try {
      await api.post(`/doctor/appointments/${appointmentId}/medical-record`, {
        complaints, anamnesis, objectiveStatus, diagnosis, prescription, recommendations
      })
      setMsg('Медкарта сохранена, приём завершён')
    } catch (e: any) {
      setError(e.response?.data?.error || 'Ошибка сохранения')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Header />
      <div className="container">
        <h2>Приём №{appointmentId} — медицинская карта</h2>
        <div className="form-card" style={{ maxWidth: 720, margin: '12px 0' }}>
          <form onSubmit={submit}>
            <div className="field">
              <label>Жалобы</label>
              <textarea rows={3} value={complaints}
                        onChange={e => setComplaints(e.target.value)} />
            </div>
            <div className="field">
              <label>Анамнез</label>
              <textarea rows={3} value={anamnesis}
                        onChange={e => setAnamnesis(e.target.value)} />
            </div>
            <div className="field">
              <label>Объективный статус</label>
              <textarea rows={3} value={objectiveStatus}
                        onChange={e => setObjectiveStatus(e.target.value)} />
            </div>
            <div className="field">
              <label>Диагноз *</label>
              <input value={diagnosis} onChange={e => setDiagnosis(e.target.value)} />
            </div>
            <div className="field">
              <label>Назначения</label>
              <textarea rows={3} value={prescription}
                        onChange={e => setPrescription(e.target.value)} />
            </div>
            <div className="field">
              <label>Рекомендации</label>
              <textarea rows={2} value={recommendations}
                        onChange={e => setRecommendations(e.target.value)} />
            </div>
            {msg && <p className="alert-success">{msg}</p>}
            {error && <p className="error">{error}</p>}
            <div className="modal-actions">
              <button className="btn" type="submit" disabled={loading || !diagnosis}>
                {loading ? 'Сохранение...' : 'Сохранить и завершить приём'}
              </button>
              <button className="btn btn-outline" type="button"
                      onClick={() => navigate('/doctor')}>Назад</button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}