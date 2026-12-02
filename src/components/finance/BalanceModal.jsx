import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import Modal from '../ui/Modal.jsx'
import { useFinance } from '../../context/useFinance.js'
import { formatCurrency } from '../../utils/format.js'

export default function BalanceModal({ open, onClose }) {
  const { financials, updateBalance } = useFinance()
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setAmount(String(Math.max(0, Math.round(financials.remaining))))
    setNote('')
    setError('')
  }, [open, financials.remaining])

  const next = Number(amount)
  const delta = Number.isFinite(next) ? Math.round(next) - Math.round(financials.remaining) : 0

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!Number.isFinite(next) || next < 0) {
      setError('Enter the amount you actually have right now.')
      return
    }
    if (delta === 0) {
      setError('That is already your balance — nothing to update.')
      return
    }
    updateBalance(next, note)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Update balance"
      description="Set the money you actually have right now. The difference is saved as one adjustment entry, so the ledger always reconciles."
    >
      <form onSubmit={handleSubmit} className="ob-form">
        <div className="balance-compare">
          <div>
            <span>Now</span>
            <strong>{formatCurrency(financials.remaining)}</strong>
          </div>
          <ArrowRight size={16} />
          <div>
            <span>After update</span>
            <strong>{Number.isFinite(next) ? formatCurrency(next) : '₹0'}</strong>
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="update-balance">
            Current balance
          </label>
          <div className="amount-field">
            <span>₹</span>
            <input
              id="update-balance"
              type="number"
              inputMode="decimal"
              min="0"
              step="1"
              placeholder="0"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value)
                if (error) setError('')
              }}
              autoFocus
            />
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="update-note">
            Note (optional)
          </label>
          <input
            id="update-note"
            className="input"
            type="text"
            maxLength={80}
            placeholder="Cash withdrawal, correction, refund…"
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          <p className="hint">
            {delta === 0
              ? 'No change yet.'
              : delta > 0
                ? `Adds ${formatCurrency(delta)} as funds received.`
                : `Records ${formatCurrency(Math.abs(delta))} as an expense adjustment.`}
          </p>
        </div>

        {error ? <div className="banner banner-bad">{error}</div> : null}

        <div className="form-actions" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-soft" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Save balance
            <ArrowRight size={15} />
          </button>
        </div>
      </form>
    </Modal>
  )
}
