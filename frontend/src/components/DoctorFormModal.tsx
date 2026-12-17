import { useEffect, useState, type FormEvent } from 'react'
import api from '../api/client'
import type { Doctor, Service } from '../types'

interface Props {
  mode: 'create' | 'edit'
  doctor?: Doctor
  onClose: () => void
  onSaved: () => void
}

export default function DoctorFormModal({ mode, doctor, onClose, onSaved }: Props) {
  const isCreate = mode === 'create'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [lastName, setLastName] = useState(doctor?.lastName ?? '')
  const [firstName, setFirstName] = useState(doctor?.firstName ?? '')
  const [middleName, setMiddleName] = useState(doctor?.middleName ?? '')
  const [phone, setPhone] = useState(doctor?.phone ?? '')
  const [specialization, setSpecialization] = useState(doctor?.specialization ?? '')
  const [cabinet, setCabinet] = useState(doctor?.cabinet ?? '')

  const [allServices, setAllServices] = useState<Service[]>([])
  const [selectedServiceIds, setSelectedServiceIds] = useState<number[]>(
    doctor?.services?.map(s => s.id) ?? []
  )

  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get<Service[]>('/services')
      .then(r => setAllServices(r.data))
      .catch(() => setError('Не удалось загрузить список услуг'))
  }, [])

  const toggleService = (id: number, checked: boolean) => {
    setSelectedServiceIds(prev =>
      checked ? [...prev, id] : prev.filter(x => x !== id)
    )
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      let savedDoctorId: number

      if (isCreate) {
        const { data } = await api.post<Doctor>('/admin/doctors', {
          email, password, lastName, firstName, middleName,
          phone, specialization, cabinet
        })
        savedDoctorId = data.id
      } else if (doctor) {
        await api.put(`/admin/doctors/${doctor.id}`, {
          lastName, firstName, middleName, phone, specialization, cabinet
        })
        savedDoctorId = doctor.id
      } else {
        throw new Error('Не передан врач для редактирования')
      }

      await api.put(`/admin/doctors/${savedDoctorId}/services`, {
        serviceIds: selectedServiceIds
      })

      onSaved()
      onClose()
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Ошибка сохранения')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ minWidth: 420, maxHeight: '90vh', overflowY: 'auto' }}
           onClick={(e) => e.stopPropagation()}>
        <h3>{isCreate ? 'Новый врач' : 'Редактировать врача'}</h3>
        <form onSubmit={submit}>
          {isCreate && (
            <>
              <div className="field">
                <input placeholder="Email" type="email" value={email}
                       onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="field">
                <input placeholder="Временный пароль" value={password}
                       onChange={(e) => setPassword(e.target.value)} />
              </div>
            </>
          )}
          <div className="field">
            <input placeholder="Фамилия" value={lastName}
                   onChange={(e) => setLastName(e.target.value)} />
          </div>
          <div className="field">
            <input placeholder="Имя" value={firstName}
                   onChange={(e) => setFirstName(e.target.value)} />
          </div>
          <div className="field">
            <input placeholder="Отчество" value={middleName}
                   onChange={(e) => setMiddleName(e.target.value)} />
          </div>
          <div className="field">
            <input placeholder="Телефон" value={phone}
                   onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="field">
            <input placeholder="Специальность" value={specialization}
                   onChange={(e) => setSpecialization(e.target.value)} />
          </div>
          <div className="field">
            <input placeholder="Кабинет" value={cabinet}
                   onChange={(e) => setCabinet(e.target.value)} />
          </div>

          <div style={{ margin: '12px 0' }}>
            <b>Услуги:</b>
            {allServices.length === 0 && (
              <p style={{ fontSize: 13, color: 'var(--muted)' }}>Услуги не загружены</p>
            )}
            <div style={{ maxHeight: 160, overflowY: 'auto', marginTop: 6 }}>
              {allServices.map(s => (
                <label key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, marginBottom: 4 }}>
                  <input
                    type="checkbox"
                    checked={selectedServiceIds.includes(s.id)}
                    onChange={(e) => toggleService(s.id, e.target.checked)}
                  />
                  {s.name} <span style={{ color: 'var(--muted)' }}>({s.price} ₽)</span>
                </label>
              ))}
            </div>
          </div>

          {error && <p className="error">{error}</p>}
          <div className="modal-actions">
            <button type="submit" className="btn" disabled={loading}>
              {loading ? 'Сохранение...' : 'Сохранить'}
            </button>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Отмена
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}