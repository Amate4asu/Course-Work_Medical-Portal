import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function Header() {
  const { user, logout } = useAuth()
  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo">МедПортал</Link>
        <nav className="nav">
          <Link to="/catalog">Каталог врачей</Link>
          {user ? (
            <>
              <span style={{ color: 'var(--muted)' }}>{user.username}</span>
              <button className="btn btn-outline" onClick={logout}>Выйти</button>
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