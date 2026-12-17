interface Props {
  title: string
  text: string
  confirmLabel?: string
  onConfirm: () => void
  onCancel: () => void
  loading?: boolean
}

export default function ConfirmModal({
  title, text, confirmLabel = 'Удалить', onConfirm, onCancel, loading
}: Props) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <p style={{ marginTop: 0 }}>{text}</p>
        <div className="modal-actions">
          <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? 'Удаление...' : confirmLabel}
          </button>
          <button className="btn btn-outline" onClick={onCancel}>Отмена</button>
        </div>
      </div>
    </div>
  )
}