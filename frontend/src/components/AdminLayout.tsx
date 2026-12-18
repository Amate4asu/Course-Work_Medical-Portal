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
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      <aside style={{
        width: 220, background: '#0f172a', color: '#e5e7eb',
        display: 'flex', flexDirection: 'column', padding: '20px 0'
      }}>
        <div style={{ padding: '0 20px 20px', fontSize: 18, fontWeight: 700 }}>
          ✚ МедПортал
          <div style={{ fontSize: 12, color: '#94a3b8', fontWeight: 400 }}>Админ-панель</div>
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {MENU.map(m => {
            const active = m.exact
              ? location.pathname === m.to
              : location.pathname.startsWith(m.to)
            return (
              <Link key={m.to} to={m.to}
                    style={{
                      padding: '10px 20px', color: active ? '#fff' : '#cbd5e1',
                      background: active ? '#1e293b' : 'transparent',
                      textDecoration: 'none', fontSize: 14
                    }}>
                {m.label}
              </Link>
            )
          })}
        </nav>
        <div style={{ marginTop: 'auto', padding: '0 20px' }}>
          <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 8 }}>{user.email}</div>
          <button className="btn btn-outline" onClick={onLogout}
                  style={{ width: '100%', borderColor: '#475569', color: '#e5e7eb' }}>
            Выйти
          </button>
          <Link to="/" style={{ display: 'block', marginTop: 10, fontSize: 13, color: '#93c5fd' }}>
            ← На сайт
          </Link>
        </div>
      </aside>
      <main style={{ flex: 1, padding: 24, overflowX: 'auto' }}>
        <Outlet />
      </main>
    </div>
  )
}