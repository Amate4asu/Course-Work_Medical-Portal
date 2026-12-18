import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { getApiErrorMessage } from '../../api/client'
import DoctorFormModal from '../../components/DoctorFormModal'
import ConfirmModal from '../../components/ConfirmModal'
import Header from '../../components/Header'
import { PlusIcon, EditIcon, TrashIcon } from '../../components/icons'
import { useAuth } from '../../auth/AuthContext'
import type { Doctor, DoctorRating, Review } from '../../types'

export default function CatalogPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [ratings, setRatings] = useState<Record<number, DoctorRating>>({})
  const [error, setError] = useState<string | null>(null)

  const [createOpen, setCreateOpen] = useState(false)
  const [editDoctor, setEditDoctor] = useState<Doctor | null>(null)
  const [deleteDoctor, setDeleteDoctor] = useState<Doctor | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [reviewsFor, setReviewsFor] = useState<Doctor | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [reviewsLoading, setReviewsLoading] = useState(false)
  const [reviewsError, setReviewsError] = useState<string | null>(null)
  const reviewsRequestId = useRef(0)

  const { user } = useAuth()
  const navigate = useNavigate()
  const isAdmin = user?.role === 'ADMIN'

  const load = useCallback(() => {
    api.get<Doctor[]>('/doctors')
      .then(async res => {
        setDoctors(res.data)
        const entries = await Promise.all(res.data.map(async d => {
          const r = await api.get<DoctorRating>(`/doctors/${d.id}/rating`)
          return [d.id, r.data] as [number, DoctorRating]
        }))
        setRatings(Object.fromEntries(entries))
      })
      .catch(() => setError('Не удалось загрузить каталог'))
  }, [])

  useEffect(() => { load() }, [load])

  const closeReviews = () => {
    reviewsRequestId.current += 1
    setReviewsFor(null)
    setReviewsLoading(false)
  }

  const toggleReviews = async (doctor: Doctor) => {
    if (reviewsFor?.id === doctor.id) {
      closeReviews()
      return
    }

    const requestId = ++reviewsRequestId.current
    setReviewsFor(doctor)
    setReviews([])
    setReviewsError(null)
    setReviewsLoading(true)
    try {
      const response = await api.get<Review[]>(`/doctors/${doctor.id}/reviews`)
      if (requestId === reviewsRequestId.current) setReviews(response.data)
    } catch {
      if (requestId === reviewsRequestId.current) {
        setReviewsError('Не удалось загрузить отзывы')
      }
    } finally {
      if (requestId === reviewsRequestId.current) setReviewsLoading(false)
    }
  }

  const onBookClick = (doctor: Doctor) => {
    if (!user) { navigate('/login'); return }
    navigate(`/booking?doctor=${doctor.id}`)
  }

  const onDeleteConfirm = async () => {
    if (!deleteDoctor) return
    setDeleting(true)
    try {
      await api.delete(`/admin/doctors/${deleteDoctor.id}`)
      setDeleteDoctor(null); load()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Ошибка удаления'))
      setDeleteDoctor(null)
    } finally { setDeleting(false) }
  }

  return (
    <>
      <Header />
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <h2 style={{ margin: 0 }}>Каталог врачей</h2>
          {isAdmin && (
            <button className="btn" onClick={() => setCreateOpen(true)}
                    title="Добавить врача" style={{ padding: '8px 10px' }}>
              <PlusIcon />
            </button>
          )}
        </div>

        {error && <p className="error">{error}</p>}

        <div className="catalog-grid">
          {doctors.map(d => {
            const rating = ratings[d.id]
            return (
              <div key={d.id} className="doctor-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h3>{d.lastName} {d.firstName} {d.middleName ?? ''}</h3>
                  {isAdmin && (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-outline" style={{ padding: '6px 8px' }}
                              onClick={() => setEditDoctor(d)}><EditIcon /></button>
                      <button className="btn btn-danger" style={{ padding: '6px 8px' }}
                              onClick={() => setDeleteDoctor(d)}><TrashIcon /></button>
                    </div>
                  )}
                </div>
                <span className="spec">{d.specialization}</span>
                {rating && (
                  <p style={{ margin: '6px 0', fontWeight: 600 }}>
                    ★ {rating.average.toFixed(1)} <span style={{ color: 'var(--muted)', fontWeight: 400 }}>
                      ({rating.count})
                    </span>
                  </p>
                )}
                {d.cabinet && <p style={{ fontSize: 13, color: 'var(--muted)' }}>Кабинет: {d.cabinet}</p>}
                {d.phone && <p style={{ fontSize: 13, color: 'var(--muted)' }}>Тел.: {d.phone}</p>}

                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button className="btn" onClick={() => onBookClick(d)}>Записаться</button>
                  <button className="btn btn-outline" onClick={() => toggleReviews(d)}>
                    Отзывы
                  </button>
                </div>

              </div>
            )
          })}
        </div>

        {reviewsFor && (
          <div className="modal-overlay" onClick={closeReviews}>
            <section
              className="modal doctor-reviews-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="doctor-reviews-title"
              onClick={e => e.stopPropagation()}
            >
              <div className="doctor-reviews-modal__header">
                <div>
                  <h3 id="doctor-reviews-title">
                    Отзывы о враче {reviewsFor.lastName} {reviewsFor.firstName} {reviewsFor.middleName ?? ''}
                  </h3>
                  <span className="spec">{reviewsFor.specialization}</span>
                </div>
                <button className="btn btn-outline" onClick={closeReviews}>
                  Закрыть
                </button>
              </div>

              {reviewsLoading && <p className="doctor-reviews-modal__status">Загрузка отзывов...</p>}
              {reviewsError && <p className="error">{reviewsError}</p>}
              {!reviewsLoading && !reviewsError && reviews.length === 0 && (
                <p className="doctor-reviews-modal__status">Отзывов пока нет</p>
              )}
              <div className="doctor-reviews-list">
                {reviews.map(review => (
                  <article key={review.id} className="doctor-review">
                    <div className="doctor-review__header">
                      <strong>★ {review.rating} — {review.patientName}</strong>
                      <time>{new Date(review.createdAt).toLocaleDateString()}</time>
                    </div>
                    {review.text && <p>{review.text}</p>}
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}

        {createOpen && (
          <DoctorFormModal mode="create" onClose={() => setCreateOpen(false)} onSaved={load} />
        )}
        {editDoctor && (
          <DoctorFormModal mode="edit" doctor={editDoctor}
                           onClose={() => setEditDoctor(null)} onSaved={load} />
        )}
        {deleteDoctor && (
          <ConfirmModal
            title="Удалить врача?"
            text={`Врач ${deleteDoctor.lastName} ${deleteDoctor.firstName} будет удалён.`}
            onConfirm={onDeleteConfirm}
            onCancel={() => setDeleteDoctor(null)}
            loading={deleting}
          />
        )}
      </div>
    </>
  )
}