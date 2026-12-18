import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import Header from '../../components/Header'

export default function ChangePasswordPage() {
  const { changePassword } = useAuth()
  const navigate = useNavigate()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      await changePassword(currentPassword, newPassword)
      navigate('/')
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка смены пароля')
    }
  }

  return (
    <>
      <Header />
      <div className="form-card">
        <h2>Смена пароля</h2>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>
          При первом входе необходимо задать постоянный пароль.
        </p>
        <form onSubmit={onSubmit}>
          <div className="field">
            <input type="password" placeholder="Текущий (временный) пароль"
                   value={currentPassword}
                   onChange={(e) => setCurrentPassword(e.target.value)} />
          </div>
          <div className="field">
            <input type="password" placeholder="Новый пароль" value={newPassword}
                   onChange={(e) => setNewPassword(e.target.value)} />
          </div>
          {error && <p className="error">{error}</p>}
          <button type="submit" className="btn" style={{ width: '100%' }}>Сохранить</button>
        </form>
      </div>
    </>
  )
}