import { useEffect, useState } from 'react'
import api from '../api/client'
import Header from '../components/Header'
import type { Review } from '../types'

export default function AdminReviewsPage() {
  const [items, setItems] = useState<Review[]>([])
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    api.get<Review[]>('/admin/reviews')
      .then(r => setItems(r.data))
      .catch(() => setError('Не удалось загрузить отзывы'))
  }
  useEffect(() => { load() }, [])

  const toggle = async (r: Review) => {
    await api.put(`/admin/reviews/${r.id}/${r.published ? 'hide' : 'publish'}`)
    load()
  }
  const remove = async (r: Review) => {
    if (!confirm('Удалить отзыв?')) return
    await api.delete(`/admin/reviews/${r.id}`)
    load()
  }

  return (
    <>
      <Header />
      <div className="container">
        <h2>Модерация отзывов</h2>
        {error && <p className="error">{error}</p>}
        <div className="catalog-grid">
          {items.map(r => (
            <div key={r.id} className="doctor-card" style={{ opacity: r.published ? 1 : 0.6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <h3>★ {r.rating} — {r.patientName}</h3>
                <span className="spec">{r.published ? 'Опубликован' : 'Скрыт'}</span>
              </div>
              {r.text && <p>{r.text}</p>}
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button className="btn btn-outline" onClick={() => toggle(r)}>
                  {r.published ? 'Скрыть' : 'Опубликовать'}
                </button>
                <button className="btn btn-danger" onClick={() => remove(r)}>Удалить</button>
              </div>
            </div>
          ))}
          {items.length === 0 && <p style={{ color: 'var(--muted)' }}>Отзывов нет</p>}
        </div>
      </div>
    </>
  )
}