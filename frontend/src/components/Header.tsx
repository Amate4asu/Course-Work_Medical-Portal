import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function Header() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const onLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo">МедПортал</Link>
        <nav className="nav">
          <Link to="/doctors">Врачи</Link>
          <Link to="/services">Услуги</Link>
          {user ? (
            <>
              {user.role === 'PATIENT' && <Link to="/booking">Записаться</Link>}
              {user.role === 'ADMIN' && <Link to="/admin">Админ-панель</Link>}
              {user.role === 'PATIENT' && <Link to="/patient">Кабинет</Link>}
              {user.role === 'DOCTOR' && <Link to="/doctor">Кабинет</Link>}
              <span style={{ color: 'var(--muted)' }}>{user.email}</span>
              <button className="btn btn-outline" onClick={onLogout}>Выйти</button>
            </>
          ) : (
            <>
              <Link to="/login">Войти</Link>
              <Link to="/register" className="btn">Регистрация</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}