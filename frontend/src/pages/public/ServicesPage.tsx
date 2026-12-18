import { useEffect, useState } from 'react'
import api from '../../api/client'
import Header from '../../components/Header'
import type { Category, Service } from '../../types'

export default function ServicesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api.get<Category[]>('/categories').then(r => setCategories(r.data)).catch(() => setError('Ошибка загрузки категорий'))
  }, [])

  useEffect(() => {
    const params = selectedCategory ? { categoryId: selectedCategory } : {}
    api.get<Service[]>('/services', { params })
      .then(r => setServices(r.data))
      .catch(() => setError('Ошибка загрузки услуг'))
  }, [selectedCategory])

  return (
    <>
      <Header />
      <div className="container">
        <h2>Медицинские услуги</h2>
        {error && <p className="error">{error}</p>}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          <button className={`btn ${selectedCategory === null ? '' : 'btn-outline'}`}
                  onClick={() => setSelectedCategory(null)}>Все</button>
          {categories.map(c => (
            <button key={c.id}
                    className={`btn ${selectedCategory === c.id ? '' : 'btn-outline'}`}
                    onClick={() => setSelectedCategory(c.id)}>
              {c.name}
            </button>
          ))}
        </div>
        <div className="catalog-grid">
          {services.map(s => (
            <div key={s.id} className="doctor-card">
              <h3>{s.name}</h3>
              <span className="spec">{s.categoryName}</span>
              {s.description && <p style={{ fontSize: 13, color: 'var(--muted)' }}>{s.description}</p>}
              <p><b>{s.price} ₽</b> · {s.durationMin} мин</p>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}