import { useEffect, useState } from 'react'
import api from '../../api/client'
import DoctorFormModal from '../../components/DoctorFormModal'
import ConfirmModal from '../../components/ConfirmModal'
import { PlusIcon, EditIcon, TrashIcon } from '../../components/icons'
import type { Doctor, DoctorRating } from '../../types'

export default function AdminDoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [ratings, setRatings] = useState<Record<number, DoctorRating>>({})
  const [error, setError] = useState<string | null>(null)

  const [createOpen, setCreateOpen] = useState(false)
  const [editDoctor, setEditDoctor] = useState<Doctor | null>(null)
  const [deleteDoctor, setDeleteDoctor] = useState<Doctor | null>(null)
  const [deleting, setDeleting] = useState(false)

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
      .catch(() => setError('Не удалось загрузить врачей'))
  }
  useEffect(() => { load() }, [])

  const onDeleteConfirm = async () => {
    if (!deleteDoctor) return
    setDeleting(true)
    try {
      await api.delete(`/admin/doctors/${deleteDoctor.id}`)
      setDeleteDoctor(null); load()
    } catch (e: any) {
      setError(e.response?.data?.error || 'Ошибка удаления')
      setDeleteDoctor(null)
    } finally { setDeleting(false) }
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Врачи</h2>
        <button className="btn" onClick={() => setCreateOpen(true)}
                title="Добавить врача" style={{ padding: '8px 10px' }}>
          <PlusIcon />
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="catalog-grid">
        {doctors.map(d => (
          <div key={d.id} className="doctor-card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <h3>{d.lastName} {d.firstName}</h3>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn btn-outline" style={{ padding: '6px 8px' }}
                        onClick={() => setEditDoctor(d)}><EditIcon /></button>
                <button className="btn btn-danger" style={{ padding: '6px 8px' }}
                        onClick={() => setDeleteDoctor(d)}><TrashIcon /></button>
              </div>
            </div>
            <span className="spec">{d.specialization}</span>
            {ratings[d.id] && (
              <p style={{ fontWeight: 600 }}>★ {ratings[d.id].average.toFixed(1)} ({ratings[d.id].count})</p>
            )}
            {d.cabinet && <p style={{ fontSize: 13, color: 'var(--muted)' }}>Кабинет: {d.cabinet}</p>}
          </div>
        ))}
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
  )
}