import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import Header from '../components/Header'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      await register(username, password)
      navigate('/')
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка регистрации')
    }
  }

  return (
    <>
      <Header />
      <div className="form-card">
        <h2>Регистрация</h2>
        <form onSubmit={onSubmit}>
          <div className="field">
            <input placeholder="Логин" value={username}
                   onChange={(e) => setUsername(e.target.value)} />
          </div>
          <div className="field">
            <input type="password" placeholder="Пароль" value={password}
                   onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p className="error">{error}</p>}
          <button type="submit" className="btn" style={{ width: '100%' }}>Создать аккаунт</button>
        </form>
        <p style={{ marginTop: 16, fontSize: 14 }}>
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </div>
    </>
  )
}