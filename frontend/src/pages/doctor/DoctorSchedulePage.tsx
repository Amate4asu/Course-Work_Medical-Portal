import { useEffect, useState } from 'react'
import api from '../../api/client'
import Header from '../../components/Header'
import type { ScheduleSlot, Weekday } from '../../types'

interface Row {
  weekday: Weekday
  startTime: string
  endTime: string
  slotDuration: number
}

const WEEKDAYS: { key: Weekday; label: string }[] = [
  { key: 'MONDAY', label: 'Понедельник' },
  { key: 'TUESDAY', label: 'Вторник' },
  { key: 'WEDNESDAY', label: 'Среда' },
  { key: 'THURSDAY', label: 'Четверг' },
  { key: 'FRIDAY', label: 'Пятница' },
  { key: 'SATURDAY', label: 'Суббота' },
  { key: 'SUNDAY', label: 'Воскресенье' }
]

export default function DoctorSchedulePage() {
  const [rows, setRows] = useState<Row[]>([])
  const [slotDuration, setSlotDuration] = useState(30)
  const [msg, setMsg] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get<ScheduleSlot[]>('/doctor/schedule')
      .then(r => {
        setRows(r.data.map(s => ({
          weekday: s.weekday,
          startTime: s.startTime.slice(0, 5),
          endTime: s.endTime.slice(0, 5),
          slotDuration: s.slotDuration
        })))
        if (r.data.length > 0) setSlotDuration(r.data[0].slotDuration)
      })
      .catch(() => setErr('Не удалось загрузить расписание'))
  }, [])

  const addRow = (weekday: Weekday) => {
    setRows(prev => [...prev, {
      weekday, startTime: '09:00', endTime: '13:00', slotDuration
    }])
  }

  const updateRow = (idx: number, patch: Partial<Row>) => {
    setRows(prev => prev.map((r, i) => i === idx ? { ...r, ...patch } : r))
  }

  const removeRow = (idx: number) => {
    setRows(prev => prev.filter((_, i) => i !== idx))
  }

  const save = async () => {
    setMsg(null); setErr(null); setLoading(true)
    try {
      await api.put('/doctor/schedule', { slots: rows })
      setMsg('Расписание сохранено')
    } catch (e: any) {
      setErr(e.response?.data?.error || 'Ошибка сохранения')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Header />
      <div className="container">
        <h2>Расписание врача</h2>

        <div className="form-card" style={{ maxWidth: 420, margin: '12px 0' }}>
          <div className="field" style={{ marginBottom: 0 }}>
            <label style={{ fontSize: 13, color: 'var(--muted)' }}>
              Длительность слота по умолчанию (мин)
            </label>
            <input type="number" min={5} max={240} value={slotDuration}
                   onChange={e => setSlotDuration(Number(e.target.value))} />
          </div>
        </div>

        {WEEKDAYS.map(({ key, label }) => {
          const dayRows = rows.map((r, i) => ({ r, i }))
            .filter(({ r }) => r.weekday === key)
          return (
            <div key={key} className="form-card" style={{ maxWidth: 720, margin: '12px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>{label}</h3>
                <button className="btn btn-outline" onClick={() => addRow(key)}>+ интервал</button>
              </div>
              {dayRows.length === 0 && (
                <p style={{ color: 'var(--muted)', fontSize: 13 }}>Выходной</p>
              )}
              {dayRows.map(({ r, i }) => (
                <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 }}>
                  <input type="time" value={r.startTime}
                         onChange={e => updateRow(i, { startTime: e.target.value })} />
                  <span>—</span>
                  <input type="time" value={r.endTime}
                         onChange={e => updateRow(i, { endTime: e.target.value })} />
                  <input type="number" min={5} max={240} value={r.slotDuration}
                         style={{ width: 80 }}
                         onChange={e => updateRow(i, { slotDuration: Number(e.target.value) })} />
                  <button className="btn btn-danger" onClick={() => removeRow(i)}>×</button>
                </div>
              ))}
            </div>
          )
        })}

        {msg && <p className="alert-success">{msg}</p>}
        {err && <p className="error">{err}</p>}
        <button className="btn" onClick={save} disabled={loading}>
          {loading ? 'Сохранение...' : 'Сохранить расписание'}
        </button>
      </div>
    </>
  )
}