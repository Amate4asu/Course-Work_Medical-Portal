import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import Header from '../components/Header'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      await login(username, password)
      navigate('/')
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка входа')
    }
  }

  return (
    <>
      <Header />
      <div className="form-card">
        <h2>Вход</h2>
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
          <button type="submit" className="btn" style={{ width: '100%' }}>Войти</button>
        </form>
        <p style={{ marginTop: 16, fontSize: 14 }}>
          Нет аккаунта? <Link to="/register">Регистрация</Link>
        </p>
      </div>
    </>
  )
}