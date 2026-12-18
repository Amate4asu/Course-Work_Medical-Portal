import { useEffect, useState } from 'react'
import api from '../../api/client'
import Header from '../../components/Header'
import type { Notification } from '../../types'

export default function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>([])
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    api.get<Notification[]>('/notifications')
      .then(r => setItems(r.data))
      .catch(() => setError('Не удалось загрузить уведомления'))
  }

  useEffect(() => {
    load()
    api.post('/notifications/read-all').catch(() => {})
  }, [])

  return (
    <>
      <Header />
      <div className="container">
        <h2>Уведомления</h2>
        {error && <p className="error">{error}</p>}
        <div className="catalog-grid">
          {items.map(n => (
            <div key={n.id} className="doctor-card"
                 style={{ opacity: n.read ? 0.75 : 1 }}>
              <h3>{n.title}</h3>
              <p>{n.body}</p>
              <p style={{ fontSize: 12, color: 'var(--muted)' }}>
                {new Date(n.createdAt).toLocaleString()}
              </p>
            </div>
          ))}
          {items.length === 0 && <p style={{ color: 'var(--muted)' }}>Уведомлений нет</p>}
        </div>
      </div>
    </>
  )
}