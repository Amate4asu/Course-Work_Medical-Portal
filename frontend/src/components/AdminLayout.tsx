import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const MENU = [
  { to: '/admin', label: 'Статистика', exact: true },
  { to: '/admin/users', label: 'Пользователи' },
  { to: '/admin/doctors', label: 'Врачи' },
  { to: '/admin/services', label: 'Услуги' },
  { to: '/admin/appointments', label: 'Записи' },
  { to: '/admin/reviews', label: 'Отзывы' }
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  if (!user || user.role !== 'ADMIN') return null

  const onLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="admin-shell">
      <aside className="admin-shell__sidebar">
        <div className="admin-shell__brand">
          ✚ МедПортал
          <div className="admin-shell__subtitle">Админ-панель</div>
        </div>
        <nav className="admin-shell__nav">
          {MENU.map(m => {
            const active = m.exact
              ? location.pathname === m.to
              : location.pathname.startsWith(m.to)
            return (
              <Link key={m.to} to={m.to}
                    className={`admin-shell__link${active ? ' is-active' : ''}`}>
                {m.label}
              </Link>
            )
          })}
        </nav>
        <div className="admin-shell__footer">
          <div className="admin-shell__email">{user.email}</div>
          <button className="btn btn-outline" onClick={onLogout}
                  style={{ width: '100%', borderColor: '#475569', color: '#e5e7eb' }}>
            Выйти
          </button>
          <Link to="/" className="admin-shell__home-link">
            ← На сайт
          </Link>
        </div>
      </aside>
      <main className="admin-shell__main">
        <Outlet />
      </main>
    </div>
  )
}