import { useEffect, useState } from 'react'
import api from '../../api/client'
import type { AdminAppointment } from '../../types'

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Ожидает',
  CONFIRMED: 'Подтверждён',
  COMPLETED: 'Завершён',
  CANCELLED: 'Отменён'
}

export default function AdminAppointmentsPage() {
  const [items, setItems] = useState<AdminAppointment[]>([])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    const params: any = {}
    if (from) params.from = from
    if (to) params.to = to
    if (status) params.status = status
    api.get<AdminAppointment[]>('/admin/appointments', { params })
      .then(r => setItems(r.data))
      .catch(() => setError('Не удалось загрузить записи'))
  }
  useEffect(() => { load() }, [])

  const cancel = async (id: number) => {
    await api.post(`/admin/appointments/${id}/cancel`)
    load()
  }

  return (
    <div>
      <h2>Записи</h2>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
        <label style={{ fontSize: 13 }}>С</label>
        <input type="date" value={from} onChange={e => setFrom(e.target.value)} />
        <label style={{ fontSize: 13 }}>По</label>
        <input type="date" value={to} onChange={e => setTo(e.target.value)} />
        <select value={status} onChange={e => setStatus(e.target.value)}
                style={{ padding: 8, borderRadius: 8 }}>
          <option value="">Все статусы</option>
          <option value="PENDING">Ожидает</option>
          <option value="CONFIRMED">Подтверждён</option>
          <option value="COMPLETED">Завершён</option>
          <option value="CANCELLED">Отменён</option>
        </select>
        <button className="btn" onClick={load}>Фильтр</button>
      </div>

      {error && <p className="error">{error}</p>}

      <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
        <thead>
          <tr style={{ background: '#f1f5f9', textAlign: 'left' }}>
            <th style={th}>Дата/время</th>
            <th style={th}>Пациент</th>
            <th style={th}>Врач</th>
            <th style={th}>Статус</th>
            <th style={th}>Действия</th>
          </tr>
        </thead>
        <tbody>
          {items.map(a => (
            <tr key={a.id} style={{ borderBottom: '1px solid var(--border)' }}>
              <td style={td}>{new Date(a.dateTime).toLocaleString()}</td>
              <td style={td}>{a.patientName}<br /><span style={{ fontSize: 12, color: 'var(--muted)' }}>{a.patientEmail}</span></td>
              <td style={td}>{a.doctorName}</td>
              <td style={td}>{STATUS_LABEL[a.status]}</td>
              <td style={td}>
                {a.status !== 'COMPLETED' && a.status !== 'CANCELLED' && (
                  <button className="btn btn-danger"
                          style={{ padding: '6px 10px', fontSize: 12 }}
                          onClick={() => cancel(a.id)}>Отменить</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const th: React.CSSProperties = { padding: '10px 12px', fontSize: 13 }
const td: React.CSSProperties = { padding: '10px 12px', fontSize: 14 }