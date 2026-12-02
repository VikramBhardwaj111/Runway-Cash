import Modal from './Modal.jsx'

export default function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', onConfirm, onCancel }) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <p style={{ fontSize: '0.85rem', lineHeight: 1.6, color: 'var(--text-2)' }}>{message}</p>
      <div className="form-actions">
        <button type="button" className="btn btn-soft" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="btn btn-danger" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
