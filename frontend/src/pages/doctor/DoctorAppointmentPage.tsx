import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api, { getApiErrorMessage } from '../../api/client'
import Header from '../../components/Header'
import type { MedicalRecord } from '../../types'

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
    } catch (e: unknown) {
      setError(getApiErrorMessage(e, 'Ошибка сохранения'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Header />
      <main className="container medical-record-page">
        <header className="medical-record-heading">
          <p className="medical-record-heading__eyebrow">ЭЛЕКТРОННАЯ МЕДИЦИНСКАЯ КАРТА</p>
          <h2>Приём №{appointmentId}</h2>
          <p>Заполните данные осмотра и сохраните медицинскую карту пациента.</p>
        </header>
        <section className="form-card medical-record-card">
          <form onSubmit={submit} className="medical-record-form">
            <div className="medical-record-fields">
              <div className="field medical-record-field">
                <label htmlFor="complaints">Жалобы</label>
                <textarea id="complaints" rows={4} value={complaints}
                          onChange={e => setComplaints(e.target.value)} />
              </div>
              <div className="field medical-record-field">
                <label htmlFor="anamnesis">Анамнез</label>
                <textarea id="anamnesis" rows={4} value={anamnesis}
                          onChange={e => setAnamnesis(e.target.value)} />
              </div>
              <div className="field medical-record-field medical-record-field--wide">
                <label htmlFor="objectiveStatus">Объективный статус</label>
                <textarea id="objectiveStatus" rows={4} value={objectiveStatus}
                          onChange={e => setObjectiveStatus(e.target.value)} />
              </div>
              <div className="field medical-record-field medical-record-field--wide">
                <label htmlFor="diagnosis">Диагноз <span aria-hidden="true">*</span></label>
                <input id="diagnosis" value={diagnosis} onChange={e => setDiagnosis(e.target.value)} />
              </div>
              <div className="field medical-record-field">
                <label htmlFor="prescription">Назначения</label>
                <textarea id="prescription" rows={4} value={prescription}
                          onChange={e => setPrescription(e.target.value)} />
              </div>
              <div className="field medical-record-field">
                <label htmlFor="recommendations">Рекомендации</label>
                <textarea id="recommendations" rows={4} value={recommendations}
                          onChange={e => setRecommendations(e.target.value)} />
              </div>
            </div>
            {msg && <p className="alert-success">{msg}</p>}
            {error && <p className="error">{error}</p>}
            <div className="medical-record-actions">
              <button className="btn" type="submit" disabled={loading || !diagnosis}>
                {loading ? 'Сохранение...' : 'Сохранить и завершить приём'}
              </button>
              <button className="btn btn-outline" type="button"
                      onClick={() => navigate('/doctor')}>Назад</button>
            </div>
          </form>
        </section>
      </main>
    </>
  )
}