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
          <Link to="/catalog">Каталог врачей</Link>
          {user ? (
            <>
              {user.role === 'ADMIN' && <Link to="/admin">Админ-панель</Link>}
              <Link to="/account">Личный кабинет</Link>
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