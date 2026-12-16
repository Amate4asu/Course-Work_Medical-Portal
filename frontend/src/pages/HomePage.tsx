import { useAuth } from '../auth/AuthContext'
import { Link } from 'react-router-dom'

export default function HomePage() {
  const { user, logout } = useAuth()
  return (
    <div style={{ maxWidth: 600, margin: '80px auto' }}>
      <h1>Портал медицинского учреждения</h1>
      {user ? (
        <>
          <p>Вы вошли как <b>{user.username}</b> ({user.role})</p>
          <Link to="/catalog">Каталог врачей</Link>
          <button onClick={logout}>Выйти</button>
        </>
      ) : (
        <>
          <p>Вы не авторизованы.</p>
          <Link to="/login">Войти</Link> | <Link to="/register">Регистрация</Link>
        </>
      )}
    </div>
  )
}