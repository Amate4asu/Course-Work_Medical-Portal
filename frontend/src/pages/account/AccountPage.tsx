import { useState, type FormEvent } from 'react'
import { useAuth } from '../../auth/AuthContext'
import Header from '../../components/Header'
import { Link } from 'react-router-dom'

export default function AccountPage() {
  const { user, changePassword } = useAuth()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  if (!user) return null

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setMsg(null)
    setErr(null)
    try {
      await changePassword(currentPassword, newPassword)
      setMsg('Пароль изменён')
      setCurrentPassword('')
      setNewPassword('')
    } catch (e: any) {
      setErr(e.response?.data?.error || 'Ошибка')
    }
  }

  return (
    <>
      <Header />
      <div className="container">
        <h2>Личный кабинет</h2>
        <div className="form-card" style={{ margin: '20px 0', maxWidth: 520 }}>
          <p><b>ФИО:</b> {user.lastName} {user.firstName}</p>
          <p><b>Email:</b> {user.email}</p>
          <p><b>Роль:</b> {user.role}</p>
        </div>

        {user.role === 'DOCTOR' && (
          <p><Link to="/doctor/schedule">Расписание приёма →</Link></p>
        )}

        <div className="form-card" style={{ margin: '20px 0', maxWidth: 520 }}>
          <h3>Сменить пароль</h3>
          <form onSubmit={onSubmit}>
            <div className="field">
              <input type="password" placeholder="Текущий пароль"
                     value={currentPassword}
                     onChange={(e) => setCurrentPassword(e.target.value)} />
            </div>
            <div className="field">
              <input type="password" placeholder="Новый пароль"
                     value={newPassword}
                     onChange={(e) => setNewPassword(e.target.value)} />
            </div>
            {msg && <p className="alert-success">{msg}</p>}
            {err && <p className="error">{err}</p>}
            <button type="submit" className="btn">Сохранить</button>
          </form>
        </div>
      </div>
    </>
  )
}