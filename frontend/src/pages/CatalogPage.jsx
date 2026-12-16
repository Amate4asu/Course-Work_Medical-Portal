import { useEffect, useState } from 'react'
import api from '../api/client'

export default function CatalogPage() {
  const [doctors, setDoctors] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    api.get('/doctors')
      .then((res) => setDoctors(res.data))
      .catch(() => setError('Не удалось загрузить каталог'))
  }, [])

  if (error) return <p style={{ color: 'red' }}>{error}</p>

  return (
    <div style={{ maxWidth: 800, margin: '40px auto' }}>
      <h2>Каталог врачей</h2>
      <div style={{ display: 'grid', gap: 12 }}>
        {doctors.map((d) => (
          <div key={d.id} style={{ border: '1px solid #ccc', padding: 12, borderRadius: 6 }}>
            <h3>{d.lastName} {d.firstName}</h3>
            <p>{d.specialization}</p>
          </div>
        ))}
      </div>
    </div>
  )
}