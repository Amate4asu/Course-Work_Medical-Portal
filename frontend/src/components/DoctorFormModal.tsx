import { useState, type FormEvent } from 'react'
import api from '../api/client'
import type { Doctor } from '../types'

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
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      if (isCreate) {
        await api.post('/admin/doctors', {
          email, password, lastName, firstName, middleName,
          phone, specialization, cabinet
        })
      } else if (doctor) {
        await api.put(`/admin/doctors/${doctor.id}`, {
          lastName, firstName, middleName, phone, specialization, cabinet
        })
      }
      onSaved()
      onClose()
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка сохранения')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ minWidth: 420 }} onClick={(e) => e.stopPropagation()}>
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