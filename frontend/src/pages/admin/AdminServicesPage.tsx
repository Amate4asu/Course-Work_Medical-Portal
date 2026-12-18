import { useCallback, useEffect, useState, type FormEvent } from 'react'
import api, { getApiErrorMessage } from '../../api/client'
import ConfirmModal from '../../components/ConfirmModal'
import { PlusIcon, EditIcon, TrashIcon } from '../../components/icons'
import type { Category, Service } from '../../types'

export default function AdminServicesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [error, setError] = useState<string | null>(null)

  const [catName, setCatName] = useState('')
  const [catMsg, setCatMsg] = useState<string | null>(null)
  const [catError, setCatError] = useState<string | null>(null)
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null)
  const [deletingCategory, setDeletingCategory] = useState(false)

  const [formOpen, setFormOpen] = useState(false)
  const [editService, setEditService] = useState<Service | null>(null)
  const [deleteService, setDeleteService] = useState<Service | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [durationMin, setDurationMin] = useState('')
  const [categoryId, setCategoryId] = useState<number | ''>('')
  const [formErr, setFormErr] = useState<string | null>(null)

  const load = useCallback(() => {
    Promise.all([
      api.get<Category[]>('/categories'),
      api.get<Service[]>('/services')
    ])
      .then(([categoryResponse, serviceResponse]) => {
        setCategories(categoryResponse.data)
        setServices(serviceResponse.data)
        setError(null)
      })
      .catch(() => setError('Ошибка загрузки услуг и категорий'))
  }, [])
  useEffect(() => { load() }, [load])

  const createCategory = async (e: FormEvent) => {
    e.preventDefault()
    setCatMsg(null)
    setCatError(null)
    try {
      await api.post('/admin/categories', { name: catName.trim() })
      setCatName(''); setCatMsg('Категория добавлена'); load()
    } catch (err: unknown) {
      setCatError(getApiErrorMessage(err, 'Ошибка добавления категории'))
    }
  }

  const onDeleteCategory = async () => {
    if (!categoryToDelete) return
    setDeletingCategory(true)
    setCatError(null)
    try {
      await api.delete(`/admin/categories/${categoryToDelete.id}`)
      setCategoryToDelete(null)
      setCatMsg('Категория удалена')
      load()
    } catch (err: unknown) {
      setCatError(getApiErrorMessage(err, 'Ошибка удаления категории'))
      setCategoryToDelete(null)
    } finally {
      setDeletingCategory(false)
    }
  }

  const openCreate = () => {
    setEditService(null); setName(''); setDescription(''); setPrice('');
    setDurationMin(''); setCategoryId(categories[0]?.id ?? ''); setFormErr(null)
    setFormOpen(true)
  }

  const openEdit = (s: Service) => {
    setEditService(s); setName(s.name); setDescription(s.description ?? '');
    setPrice(String(s.price)); setDurationMin(String(s.durationMin));
    setCategoryId(s.categoryId); setFormErr(null); setFormOpen(true)
  }

  const submitForm = async (e: FormEvent) => {
    e.preventDefault()
    setFormErr(null)
    try {
      const payload = {
        name, description,
        price: Number(price),
        durationMin: Number(durationMin),
        categoryId: Number(categoryId)
      }
      if (editService) {
        await api.put(`/admin/services/${editService.id}`, payload)
      } else {
        await api.post('/admin/services', payload)
      }
      setFormOpen(false); load()
    } catch (err: unknown) {
      setFormErr(getApiErrorMessage(err, 'Ошибка сохранения'))
    }
  }

  const onDelete = async () => {
    if (!deleteService) return
    setDeleting(true)
    try {
      await api.delete(`/admin/services/${deleteService.id}`)
      setDeleteService(null); load()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Ошибка удаления'))
      setDeleteService(null)
    } finally { setDeleting(false) }
  }

  return (
    <>
      <>
        <h2>Услуги (админ)</h2>
        {error && <p className="error">{error}</p>}

        <div className="form-card admin-category-panel" style={{ maxWidth: 520, margin: '20px 0' }}>
          <h3>Новая категория</h3>
          <form onSubmit={createCategory} style={{ display: 'flex', gap: 8 }}>
            <div className="field" style={{ flex: 1, marginBottom: 0 }}>
              <input placeholder="Название категории" value={catName}
                     onChange={e => setCatName(e.target.value)} />
            </div>
            <button className="btn" type="submit" disabled={!catName.trim()}>Добавить</button>
          </form>
          {catMsg && <p style={{ marginBottom: 0 }}>{catMsg}</p>}
          {catError && <p className="error">{catError}</p>}
          {categories.length > 0 && (
            <ul className="admin-category-list">
              {categories.map(category => (
                <li key={category.id} className="admin-category-list__item">
                  <span>{category.name}</span>
                  <button
                    className="btn btn-danger admin-category-list__delete"
                    type="button"
                    title={`Удалить категорию ${category.name}`}
                    aria-label={`Удалить категорию ${category.name}`}
                    onClick={() => setCategoryToDelete(category)}
                  >
                    <TrashIcon />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <h3 style={{ margin: 0 }}>Список услуг</h3>
          <button className="btn" onClick={openCreate} title="Добавить услугу"
                  style={{ padding: '8px 10px' }}><PlusIcon /></button>
        </div>

        <div className="catalog-grid">
          {services.map(s => (
            <div key={s.id} className="doctor-card">
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <h3>{s.name}</h3>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-outline" style={{ padding: '6px 8px' }}
                          onClick={() => openEdit(s)}><EditIcon /></button>
                  <button className="btn btn-danger" style={{ padding: '6px 8px' }}
                          onClick={() => setDeleteService(s)}><TrashIcon /></button>
                </div>
              </div>
              <span className="spec">{s.categoryName}</span>
              <p>{s.price} ₽ · {s.durationMin} мин</p>
            </div>
          ))}
        </div>

        {formOpen && (
          <div className="modal-overlay" onClick={() => setFormOpen(false)}>
            <div className="modal" style={{ minWidth: 420 }} onClick={e => e.stopPropagation()}>
              <h3>{editService ? 'Редактировать услугу' : 'Новая услуга'}</h3>
              <form onSubmit={submitForm}>
                <div className="field"><input placeholder="Название" value={name} onChange={e => setName(e.target.value)} /></div>
                <div className="field"><input placeholder="Описание" value={description} onChange={e => setDescription(e.target.value)} /></div>
                <div className="field"><input placeholder="Цена" type="number" value={price} onChange={e => setPrice(e.target.value)} /></div>
                <div className="field"><input placeholder="Длительность, мин" type="number" value={durationMin} onChange={e => setDurationMin(e.target.value)} /></div>
                <div className="field">
                  <select value={categoryId} onChange={e => setCategoryId(Number(e.target.value))}
                          style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)' }}>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                {formErr && <p className="error">{formErr}</p>}
                <div className="modal-actions">
                  <button className="btn" type="submit">Сохранить</button>
                  <button className="btn btn-outline" type="button" onClick={() => setFormOpen(false)}>Отмена</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {deleteService && (
          <ConfirmModal
            title="Удалить услугу?"
            text={`Услуга «${deleteService.name}» будет удалена.`}
            onConfirm={onDelete}
            onCancel={() => setDeleteService(null)}
            loading={deleting}
          />
        )}

        {categoryToDelete && (
          <ConfirmModal
            title="Удалить категорию?"
            text={`Категория «${categoryToDelete.name}» будет удалена. Категорию с привязанными услугами удалить нельзя.`}
            onConfirm={onDeleteCategory}
            onCancel={() => setCategoryToDelete(null)}
            loading={deletingCategory}
          />
        )}
      </>
    </>
  )
}