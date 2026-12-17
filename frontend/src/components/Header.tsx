import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import api from '../api/client'

export default function Header() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    if (!user) { setUnread(0); return }
    const load = () => {
      api.get<{ count: number }>('/notifications/unread-count')
        .then(r => setUnread(r.data.count))
        .catch(() => {})
    }
    load()
    const id = setInterval(load, 30000)
    return () => clearInterval(id)
  }, [user])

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
              {user.role === 'ADMIN' && <Link to="/admin">Админ-панель</Link>}
              {user.role === 'PATIENT' && <Link to="/patient">Кабинет</Link>}
              {user.role === 'DOCTOR' && <Link to="/doctor">Кабинет</Link>}
              {user.role === 'PATIENT' && <Link to="/booking">Записаться</Link>}
              <Link to="/notifications" style={{ position: 'relative' }}>
                🔔{unread > 0 && (
                  <span style={{
                    position: 'absolute', top: -6, right: -10,
                    background: 'var(--danger)', color: '#fff',
                    borderRadius: 999, fontSize: 10, padding: '1px 5px'
                  }}>{unread}</span>
                )}
              </Link>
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