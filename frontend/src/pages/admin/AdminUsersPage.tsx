import { useEffect, useState, type FormEvent } from 'react'
import api from '../../api/client'
import type { AdminUser } from '../../types'

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [roleFilter, setRoleFilter] = useState<string>('')
  const [error, setError] = useState<string | null>(null)

  const [aEmail, setAEmail] = useState('')
  const [aPassword, setAPassword] = useState('')
  const [aMsg, setAMsg] = useState<string | null>(null)

  const load = () => {
    const params = roleFilter ? { role: roleFilter } : {}
    api.get<AdminUser[]>('/admin/users', { params })
      .then(r => setUsers(r.data))
      .catch(() => setError('Не удалось загрузить пользователей'))
  }
  useEffect(() => { load() }, [roleFilter])

  const toggleActive = async (u: AdminUser) => {
    await api.put(`/admin/users/${u.id}/${u.active ? 'block' : 'unblock'}`)
    load()
  }

  const createAdmin = async (e: FormEvent) => {
    e.preventDefault()
    setAMsg(null)
    try {
      await api.post('/admin/admins', { email: aEmail, password: aPassword })
      setAMsg('Админ создан (временный пароль)')
      setAEmail(''); setAPassword('')
      load()
    } catch (e: any) {
      setError(e.response?.data?.error || 'Ошибка')
    }
  }

  return (
    <div>
      <h2>Пользователи</h2>

      <div className="form-card" style={{ maxWidth: 520, margin: '12px 0' }}>
        <h3>Создать администратора</h3>
        <form onSubmit={createAdmin}>
          <div className="field">
            <input placeholder="Email" type="email" value={aEmail}
                   onChange={e => setAEmail(e.target.value)} />
          </div>
          <div className="field">
            <input placeholder="Временный пароль" value={aPassword}
                   onChange={e => setAPassword(e.target.value)} />
          </div>
          {aMsg && <p className="alert-success">{aMsg}</p>}
          <button className="btn" type="submit">Создать админа</button>
        </form>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
                style={{ padding: 8, borderRadius: 8 }}>
          <option value="">Все роли</option>
          <option value="PATIENT">Пациенты</option>
          <option value="DOCTOR">Врачи</option>
          <option value="ADMIN">Админы</option>
        </select>
      </div>

      {error && <p className="error">{error}</p>}

      <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
        <thead>
          <tr style={{ background: '#f1f5f9', textAlign: 'left' }}>
            <th style={th}>Email</th>
            <th style={th}>ФИО</th>
            <th style={th}>Роль</th>
            <th style={th}>Статус</th>
            <th style={th}>Действия</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id} style={{ borderBottom: '1px solid var(--border)' }}>
              <td style={td}>{u.email}</td>
              <td style={td}>{u.lastName} {u.firstName}</td>
              <td style={td}>{u.role}</td>
              <td style={td}>{u.active ? 'Активен' : 'Заблокирован'}</td>
              <td style={td}>
                <button className={`btn ${u.active ? 'btn-danger' : ''}`}
                        style={{ padding: '6px 10px', fontSize: 12 }}
                        onClick={() => toggleActive(u)}>
                  {u.active ? 'Заблокировать' : 'Разблокировать'}
                </button>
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