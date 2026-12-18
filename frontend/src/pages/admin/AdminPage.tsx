import { useState, type FormEvent } from 'react'
import api from '../../api/client'
import Header from '../../components/Header'
import { Link } from 'react-router-dom'

export default function AdminPage() {
  const [dEmail, setDEmail] = useState('')
  const [dPassword, setDPassword] = useState('')
  const [dLastName, setDLastName] = useState('')
  const [dFirstName, setDFirstName] = useState('')
  const [dMiddleName, setDMiddleName] = useState('')
  const [dPhone, setDPhone] = useState('')
  const [dSpec, setDSpec] = useState('')
  const [dCabinet, setDCabinet] = useState('')
  const [dMsg, setDMsg] = useState<string | null>(null)
  const [dErr, setDErr] = useState<string | null>(null)

  const [aEmail, setAEmail] = useState('')
  const [aPassword, setAPassword] = useState('')
  const [aMsg, setAMsg] = useState<string | null>(null)
  const [aErr, setAErr] = useState<string | null>(null)

  const createDoctor = async (e: FormEvent) => {
    e.preventDefault()
    setDMsg(null); setDErr(null)
    try {
      await api.post('/admin/doctors', {
        email: dEmail, password: dPassword,
        lastName: dLastName, firstName: dFirstName, middleName: dMiddleName,
        phone: dPhone, specialization: dSpec, cabinet: dCabinet
      })
      setDMsg('Врач создан. Пароль временный — врач должен сменить его при входе.')
      setDEmail(''); setDPassword(''); setDLastName(''); setDFirstName('');
      setDMiddleName(''); setDPhone(''); setDSpec(''); setDCabinet('')
    } catch (e: any) {
      setDErr(e.response?.data?.error || 'Ошибка')
    }
  }

  const createAdmin = async (e: FormEvent) => {
    e.preventDefault()
    setAMsg(null); setAErr(null)
    try {
      await api.post('/admin/admins', { email: aEmail, password: aPassword })
      setAMsg('Админ создан. Пароль временный — админ должен сменить его при входе.')
      setAEmail(''); setAPassword('')
    } catch (e: any) {
      setAErr(e.response?.data?.error || 'Ошибка')
    }
  }

  return (
    <>
      <Header />
      <div className="container">
        <h2>Админ-панель</h2>

        <p>
          <Link to="/admin/services">Управление услугами →</Link> |{' '}
          <Link to="/admin/reviews">Модерация отзывов →</Link>
        </p>

        <div className="form-card" style={{ maxWidth: 560, margin: '20px 0' }}>
          <h3>Создать врача</h3>
          <form onSubmit={createDoctor}>
            <div className="field"><input placeholder="Email" type="email" value={dEmail} onChange={e => setDEmail(e.target.value)} /></div>
            <div className="field"><input placeholder="Временный пароль" value={dPassword} onChange={e => setDPassword(e.target.value)} /></div>
            <div className="field"><input placeholder="Фамилия" value={dLastName} onChange={e => setDLastName(e.target.value)} /></div>
            <div className="field"><input placeholder="Имя" value={dFirstName} onChange={e => setDFirstName(e.target.value)} /></div>
            <div className="field"><input placeholder="Отчество" value={dMiddleName} onChange={e => setDMiddleName(e.target.value)} /></div>
            <div className="field"><input placeholder="Телефон" value={dPhone} onChange={e => setDPhone(e.target.value)} /></div>
            <div className="field"><input placeholder="Специальность" value={dSpec} onChange={e => setDSpec(e.target.value)} /></div>
            <div className="field"><input placeholder="Кабинет" value={dCabinet} onChange={e => setDCabinet(e.target.value)} /></div>
            {dMsg && <p className="alert-success">{dMsg}</p>}
            {dErr && <p className="error">{dErr}</p>}
            <button type="submit" className="btn">Создать врача</button>
          </form>
        </div>

        <div className="form-card" style={{ maxWidth: 560, margin: '20px 0' }}>
          <h3>Создать администратора</h3>
          <form onSubmit={createAdmin}>
            <div className="field"><input placeholder="Email" type="email" value={aEmail} onChange={e => setAEmail(e.target.value)} /></div>
            <div className="field"><input placeholder="Временный пароль" value={aPassword} onChange={e => setAPassword(e.target.value)} /></div>
            {aMsg && <p className="alert-success">{aMsg}</p>}
            {aErr && <p className="error">{aErr}</p>}
            <button type="submit" className="btn">Создать админа</button>
          </form>
        </div>
      </div>
    </>
  )
}