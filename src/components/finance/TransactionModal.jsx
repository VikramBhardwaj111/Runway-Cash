import { useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import Modal from '../ui/Modal.jsx'
import { CATEGORIES, DEFAULT_CATEGORY, getCategory } from '../../data/constants.js'
import { useFinance } from '../../context/useFinance.js'
import { todayISO } from '../../utils/format.js'

const emptyForm = {
  type: 'expense',
  amount: '',
  title: '',
  category: DEFAULT_CATEGORY,
  date: todayISO(),
  note: '',
}

export default function TransactionModal({ open, transaction, onClose, onRequestDelete }) {
  const { addTransaction, updateTransaction } = useFinance()
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const isEditing = Boolean(transaction)

  useEffect(() => {
    if (!open) return
    if (transaction) {
      setForm({
        type: transaction.type === 'income' ? 'income' : 'expense',
        amount: String(transaction.amount ?? ''),
        title: transaction.title || '',
        category: transaction.category || DEFAULT_CATEGORY,
        date: transaction.date || todayISO(),
        note: transaction.note || '',
      })
    } else {
      setForm({ ...emptyForm, date: todayISO() })
    }
    setError('')
  }, [open, transaction])

  const update = (patch) => setForm((current) => ({ ...current, ...patch }))

  const handleSubmit = (event) => {
    event.preventDefault()
    const amount = Number(form.amount)
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter an amount greater than zero.')
      return
    }

    const fallbackTitle =
      form.type === 'income' ? 'Funds added' : `${getCategory(form.category).label} expense`
    const payload = {
      ...form,
      amount,
      title: form.title.trim() || fallbackTitle,
    }

    if (isEditing) updateTransaction(transaction.id, payload)
    else addTransaction(payload)

    onClose()
  }

  const isIncome = form.type === 'income'

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit entry' : 'Add an entry'}
      description={
        isEditing ? 'Changes update your balance and charts immediately.' : 'Log what you spent, or add money you received.'
      }
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
        <div className="segmented" style={{ alignSelf: 'flex-start' }}>
          <button
            type="button"
            className={!isIncome ? 'is-active' : ''}
            onClick={() => update({ type: 'expense' })}
          >
            Expense
          </button>
          <button
            type="button"
            className={isIncome ? 'is-active' : ''}
            onClick={() => update({ type: 'income' })}
          >
            Funds added
          </button>
        </div>

        <div className="field">
          <label className="label" htmlFor="tx-amount">
            Amount
          </label>
          <div className="amount-field">
            <span>₹</span>
            <input
              id="tx-amount"
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              placeholder="0"
              value={form.amount}
              onChange={(event) => update({ amount: event.target.value })}
              autoFocus
            />
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="tx-title">
            {isIncome ? 'Source (optional)' : 'What was it for?'}
          </label>
          <input
            id="tx-title"
            className="input"
            type="text"
            maxLength={80}
            placeholder={isIncome ? 'Salary, refund, gift…' : 'Coffee, metro card, rent…'}
            value={form.title}
            onChange={(event) => update({ title: event.target.value })}
          />
        </div>

        {!isIncome ? (
          <div className="field">
            <span className="label">Category</span>
            <div className="chips">
              {CATEGORIES.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  className={`chip ${form.category === category.id ? 'is-active' : ''}`}
                  onClick={() => update({ category: category.id })}
                >
                  {category.label}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="form-grid">
          <div className="field">
            <label className="label" htmlFor="tx-date">
              Date
            </label>
            <input
              id="tx-date"
              className="input"
              type="date"
              value={form.date}
              max={todayISO()}
              onChange={(event) => update({ date: event.target.value })}
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="tx-note">
              Note (optional)
            </label>
            <input
              id="tx-note"
              className="input"
              type="text"
              maxLength={160}
              placeholder="Split with a friend?"
              value={form.note}
              onChange={(event) => update({ note: event.target.value })}
            />
          </div>
        </div>

        {error ? <div className="banner banner-bad">{error}</div> : null}

        <div className="form-actions" style={{ justifyContent: 'space-between' }}>
          <div>
            {isEditing ? (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => {
                  onClose()
                  onRequestDelete(transaction)
                }}
              >
                <Trash2 size={14} />
                Delete
              </button>
            ) : null}
          </div>
          <div style={{ display: 'flex', gap: 9 }}>
            <button type="button" className="btn btn-soft" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEditing ? 'Save changes' : isIncome ? 'Add funds' : 'Log expense'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  )
}
