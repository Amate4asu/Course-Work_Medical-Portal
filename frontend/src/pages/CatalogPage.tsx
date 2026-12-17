import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import BookingModal from '../components/BookingModal'
import DoctorFormModal from '../components/DoctorFormModal'
import ConfirmModal from '../components/ConfirmModal'
import Header from '../components/Header'
import { PlusIcon, EditIcon, TrashIcon } from '../components/icons'
import { useAuth } from '../auth/AuthContext'
import type { Doctor } from '../types'

export default function CatalogPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [error, setError] = useState<string | null>(null)
  const [bookedMsg, setBookedMsg] = useState<string | null>(null)

  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null)

  const [createOpen, setCreateOpen] = useState(false)
  const [editDoctor, setEditDoctor] = useState<Doctor | null>(null)
  const [deleteDoctor, setDeleteDoctor] = useState<Doctor | null>(null)
  const [deleting, setDeleting] = useState(false)

  const { user } = useAuth()
  const navigate = useNavigate()
  const isAdmin = user?.role === 'ADMIN'

  const load = () => {
    api.get<Doctor[]>('/doctors')
      .then((res) => setDoctors(res.data))
      .catch(() => setError('Не удалось загрузить каталог'))
  }

  useEffect(() => { load() }, [])

  const onBookClick = (doctor: Doctor) => {
    if (!user) { navigate('/login'); return }
    navigate(`/booking?doctor=${doctor.id}`)
  }

  const onDeleteConfirm = async () => {
    if (!deleteDoctor) return
    setDeleting(true)
    try {
      await api.delete(`/admin/doctors/${deleteDoctor.id}`)
      setDeleteDoctor(null)
      load()
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка удаления')
      setDeleteDoctor(null)
    } finally {
      setDeleting(false)
    }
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

        {bookedMsg && <p className="alert-success">{bookedMsg}</p>}
        {error && <p className="error">{error}</p>}

        <div className="catalog-grid">
          {doctors.map((d) => (
            <div key={d.id} className="doctor-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3>{d.lastName} {d.firstName} {d.middleName ?? ''}</h3>
                {isAdmin && (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-outline"
                            title="Редактировать"
                            style={{ padding: '6px 8px' }}
                            onClick={() => setEditDoctor(d)}>
                      <EditIcon />
                    </button>
                    <button className="btn btn-danger"
                            title="Удалить"
                            style={{ padding: '6px 8px' }}
                            onClick={() => setDeleteDoctor(d)}>
                      <TrashIcon />
                    </button>
                  </div>
                )}
              </div>
              <span className="spec">{d.specialization}</span>
              {d.cabinet && <p style={{ fontSize: 13, color: 'var(--muted)' }}>Кабинет: {d.cabinet}</p>}
              {d.phone && <p style={{ fontSize: 13, color: 'var(--muted)' }}>Тел.: {d.phone}</p>}
              <button className="btn" onClick={() => onBookClick(d)}>Записаться</button>
            </div>
          ))}
        </div>

        {bookingDoctor && (
          <BookingModal
            doctor={bookingDoctor}
            onClose={() => setBookingDoctor(null)}
            onBooked={() => setBookedMsg('Вы успешно записаны!')}
          />
        )}

        {createOpen && (
          <DoctorFormModal
            mode="create"
            onClose={() => setCreateOpen(false)}
            onSaved={load}
          />
        )}

        {editDoctor && (
          <DoctorFormModal
            mode="edit"
            doctor={editDoctor}
            onClose={() => setEditDoctor(null)}
            onSaved={load}
          />
        )}

        {deleteDoctor && (
          <ConfirmModal
            title="Удалить врача?"
            text={`Врач ${deleteDoctor.lastName} ${deleteDoctor.firstName} будет удалён. Действие необратимо.`}
            onConfirm={onDeleteConfirm}
            onCancel={() => setDeleteDoctor(null)}
            loading={deleting}
          />
        )}
      </div>
    </>
  )
}