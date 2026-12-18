import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { getApiErrorMessage } from '../../api/client'
import Header from '../../components/Header'
import type { PatientAppointment, PatientMedicalRecord, Review } from '../../types'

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
  const [myReviews, setMyReviews] = useState<Review[]>([])
  const [error, setError] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)

  const [reviewFor, setReviewFor] = useState<number | null>(null)
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [reviewErr, setReviewErr] = useState<string | null>(null)

  const loadAppointments = useCallback(() => {
    api.get<PatientAppointment[]>('/patient/appointments')
      .then(r => setAppointments(r.data))
      .catch(() => setError('Не удалось загрузить записи'))
  }, [])
  const loadRecords = useCallback(() => {
    api.get<PatientMedicalRecord[]>('/patient/medical-records')
      .then(r => setRecords(r.data))
      .catch(() => setError('Не удалось загрузить медкарту'))
  }, [])
  const loadMyReviews = useCallback(() => {
    api.get<Review[]>('/patient/reviews')
      .then(r => setMyReviews(r.data))
      .catch(() => {})
  }, [])

  useEffect(() => {
    const refresh = () => {
      loadAppointments()
      loadRecords()
      loadMyReviews()
    }

    refresh()
    const intervalId = window.setInterval(refresh, 30000)
    window.addEventListener('focus', refresh)
    return () => {
      window.clearInterval(intervalId)
      window.removeEventListener('focus', refresh)
    }
  }, [loadAppointments, loadRecords, loadMyReviews])

  const cancel = async (id: number) => {
    setError(null); setMsg(null)
    try {
      await api.post(`/patient/appointments/${id}/cancel`)
      setMsg('Запись отменена')
      loadAppointments()
    } catch (e: unknown) {
      setError(getApiErrorMessage(e, 'Ошибка отмены'))
    }
  }

  const openReview = (id: number) => {
    setReviewFor(id)
    setRating(5)
    setText('')
    setReviewErr(null)
  }

  const submitReview = async () => {
    if (!reviewFor) return
    setReviewErr(null)
    try {
      await api.post('/reviews', { appointmentId: reviewFor, rating, text })
      setReviewFor(null)
      setRating(5)
      setText('')
      setMsg('Отзыв отправлен')
      loadAppointments()
      loadMyReviews()
    } catch (e: unknown) {
      setReviewErr(getApiErrorMessage(e, 'Ошибка'))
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
                  onClick={() => {
                    setTab('appointments')
                    loadAppointments()
                    loadMyReviews()
                  }}>Мои записи</button>
          <button className={`btn ${tab === 'records' ? '' : 'btn-outline'}`}
                  onClick={() => {
                    setTab('records')
                    loadRecords()
                    loadMyReviews()
                  }}>Моя медкарта</button>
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
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  {(a.status === 'PENDING' || a.status === 'CONFIRMED') && (
                    <button className="btn btn-danger" onClick={() => cancel(a.id)}>Отменить</button>
                  )}
                  {a.status === 'COMPLETED' && !myReviews.some(r => r.appointmentId === a.id) && (
                    <button className="btn" onClick={() => openReview(a.id)}>Оставить отзыв</button>
                  )}
                </div>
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
                {!myReviews.some(review => review.appointmentId === r.appointmentId) && (
                  <button className="btn" onClick={() => openReview(r.appointmentId)}>
                    Оставить отзыв
                  </button>
                )}
              </div>
            ))}
            {records.length === 0 && <p style={{ color: 'var(--muted)' }}>Медкарта пуста</p>}
          </div>
        )}

        {reviewFor && (
          <div className="modal-overlay" onClick={() => setReviewFor(null)}>
            <section
              className="modal review-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="review-modal-title"
              onClick={e => e.stopPropagation()}
            >
              <h3 id="review-modal-title">Оцените приём</h3>
              <p className="review-modal__description">
                Ваш отзыв поможет другим пациентам выбрать врача.
              </p>
              <div className="field review-modal__field">
                <label htmlFor="review-rating">Оценка</label>
                <select value={rating} onChange={e => setRating(Number(e.target.value))}
                        id="review-rating">
                  {[5, 4, 3, 2, 1].map(v => <option key={v} value={v}>{v} ★</option>)}
                </select>
              </div>
              <div className="field review-modal__field">
                <label htmlFor="review-text">Текст отзыва</label>
                <textarea id="review-text" rows={5} value={text} onChange={e => setText(e.target.value)} />
              </div>
              {reviewErr && <p className="error">{reviewErr}</p>}
              <div className="modal-actions review-modal__actions">
                <button className="btn" onClick={submitReview}>Отправить</button>
                <button className="btn btn-outline" onClick={() => setReviewFor(null)}>Отмена</button>
              </div>
            </section>
          </div>
        )}
      </div>
    </>
  )
}