import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import Header from '../../components/Header'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [lastName, setLastName] = useState('')
  const [firstName, setFirstName] = useState('')
  const [middleName, setMiddleName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      await register({ email, password, firstName, lastName, middleName, phone })
      navigate('/')
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка регистрации')
    }
  }

  return (
    <>
      <Header />
      <div className="form-card" style={{ maxWidth: 460 }}>
        <h2>Регистрация пациента</h2>
        <form onSubmit={onSubmit}>
          <div className="field">
            <input placeholder="Фамилия" value={lastName}
                   onChange={(e) => setLastName(e.target.value)} />
          </div>
          <div className="field">
            <input placeholder="Имя" value={firstName}
                   onChange={(e) => setFirstName(e.target.value)} />
          </div>
          <div className="field">
            <input placeholder="Отчество (необязательно)" value={middleName}
                   onChange={(e) => setMiddleName(e.target.value)} />
          </div>
          <div className="field">
            <input placeholder="Email" type="email" value={email}
                   onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <input placeholder="Телефон" value={phone}
                   onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="field">
            <input placeholder="Пароль" type="password" value={password}
                   onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p className="error">{error}</p>}
          <button type="submit" className="btn" style={{ width: '100%' }}>Зарегистрироваться</button>
        </form>
        <p style={{ marginTop: 16, fontSize: 14 }}>
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </div>
    </>
  )
}