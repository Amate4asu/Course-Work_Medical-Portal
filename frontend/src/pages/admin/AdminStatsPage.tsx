import { useEffect, useState } from 'react'
import api from '../../api/client'
import type { AdminStats } from '../../types'

export default function AdminStatsPage() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    api.get<AdminStats>('/admin/stats')
      .then(r => setStats(r.data))
      .catch(() => setError('Не удалось загрузить статистику'))
  }, [])

  const downloadReport = async () => {
    setDownloading(true)
    try {
      const res = await api.get('/admin/reports/summary.pdf', {
        responseType: 'blob'
      })
      const blob = new Blob([res.data], { type: 'application/pdf' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'medportal-report.pdf'
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch {
      setError('Не удалось скачать отчёт')
    } finally {
      setDownloading(false)
    }
  }

  if (error) return <p className="error">{error}</p>
  if (!stats) return <p>Загрузка...</p>

  const card = (title: string, value: string | number) => (
    <div className="doctor-card" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 28, fontWeight: 700 }}>{value}</div>
      <div style={{ color: 'var(--muted)', fontSize: 13 }}>{title}</div>
    </div>
  )

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Статистика</h2>
        <button className="btn" onClick={downloadReport} disabled={downloading}>
          {downloading ? 'Формирование...' : 'Скачать PDF-отчёт'}
        </button>
      </div>

      <div className="catalog-grid">
        {card('Пользователей', stats.totalUsers)}
        {card('Врачей', stats.totalDoctors)}
        {card('Пациентов', stats.totalPatients)}
        {card('Всего записей', stats.totalAppointments)}
        {card('Записей сегодня', stats.appointmentsToday)}
        {card('Ожидают', stats.appointmentsPending)}
        {card('Завершено', stats.appointmentsCompleted)}
        {card('Отменено', stats.appointmentsCancelled)}
        {card('Отзывов', stats.totalReviews)}
        {card('Средний рейтинг', stats.averageRating.toFixed(2))}
      </div>

      <h3 style={{ marginTop: 24 }}>Топ врачей по рейтингу</h3>
      <div className="catalog-grid">
        {stats.topDoctors.map(d => (
          <div key={d.doctorId} className="doctor-card">
            <h3>{d.doctorName}</h3>
            <p>★ {d.averageRating.toFixed(2)} ({d.reviewsCount} отзывов)</p>
          </div>
        ))}
        {stats.topDoctors.length === 0 && <p style={{ color: 'var(--muted)' }}>Нет отзывов</p>}
      </div>
    </div>
  )
}