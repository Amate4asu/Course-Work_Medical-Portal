import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import Header from '../../components/Header'

export default function HomePage() {
  const { user } = useAuth()
  return (
    <>
      <Header />
      <div className="container">
        <section className="hero">
          <h1>Портал медицинского учреждения</h1>
          <p>Онлайн-запись к врачу, каталог специалистов и личный кабинет пациента.</p>
          {!user && (
            <Link to="/register" className="btn">Записаться на приём</Link>
          )}
        </section>
      </div>
    </>
  )
}