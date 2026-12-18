import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import DoctorFormModal from '../components/DoctorFormModal'
import ConfirmModal from '../components/ConfirmModal'
import Header from '../components/Header'
import { PlusIcon, EditIcon, TrashIcon } from '../components/icons'
import { useAuth } from '../auth/AuthContext'
import type { Doctor, DoctorRating, Review } from '../types'

export default function CatalogPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [ratings, setRatings] = useState<Record<number, DoctorRating>>({})
  const [error, setError] = useState<string | null>(null)

  const [createOpen, setCreateOpen] = useState(false)
  const [editDoctor, setEditDoctor] = useState<Doctor | null>(null)
  const [deleteDoctor, setDeleteDoctor] = useState<Doctor | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [reviewsFor, setReviewsFor] = useState<number | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])

  const { user } = useAuth()
  const navigate = useNavigate()
  const isAdmin = user?.role === 'ADMIN'

  const load = () => {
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
  }

  useEffect(() => { load() }, [])

  const toggleReviews = async (doctorId: number) => {
    if (reviewsFor === doctorId) { setReviewsFor(null); return }
    setReviewsFor(doctorId)
    const r = await api.get<Review[]>(`/doctors/${doctorId}/reviews`)
    setReviews(r.data)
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
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка удаления')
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
                  <button className="btn btn-outline" onClick={() => toggleReviews(d.id)}>
                    Отзывы
                  </button>
                </div>

                {reviewsFor === d.id && (
                  <div style={{ marginTop: 10, borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                    {reviews.length === 0 && (
                      <p style={{ fontSize: 13, color: 'var(--muted)' }}>Отзывов пока нет</p>
                    )}
                    {reviews.map(r => (
                      <div key={r.id} style={{ marginBottom: 8 }}>
                        <b>★ {r.rating}</b> — {r.patientName}
                        {r.text && <p style={{ margin: '2px 0', fontSize: 13 }}>{r.text}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>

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