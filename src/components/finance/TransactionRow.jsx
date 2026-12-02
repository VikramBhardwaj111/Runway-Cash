import { memo } from 'react'
import { ArrowDownLeft, Pencil, Trash2 } from 'lucide-react'
import { getCategory } from '../../data/constants.js'
import { formatCurrency, relativeDay } from '../../utils/format.js'

function TransactionRow({ tx, onEdit, onDelete }) {
  const isIncome = tx.type === 'income'
  const category = getCategory(tx.category)
  const Icon = isIncome ? ArrowDownLeft : category.icon

  return (
    <div className="row">
      <div
        className={`row-icon ${isIncome ? 'income' : ''}`}
        style={isIncome ? undefined : { color: category.color }}
      >
        <Icon size={17} />
      </div>

      <div className="row-main">
        <div className="row-title">{tx.title}</div>
        <div className="row-meta">
          {isIncome ? (
            <span className="row-cat">
              <span className="row-dot" style={{ background: 'var(--positive)' }} />
              Funds added
            </span>
          ) : (
            <span className="row-cat">
              <span className="row-dot" style={{ background: category.color }} />
              {category.label}
            </span>
          )}
          <span>·</span>
          <span>{relativeDay(tx.date)}</span>
        </div>
        {tx.note ? <div className="row-note">{tx.note}</div> : null}
      </div>

      <div className={`row-amount ${isIncome ? 'income' : ''}`}>
        {isIncome ? '+' : '−'}
        {formatCurrency(tx.amount)}
      </div>

      {onEdit || onDelete ? (
        <div className="row-actions">
          {onEdit ? (
            <button
              type="button"
              className="row-action"
              onClick={() => onEdit(tx)}
              aria-label={`Edit ${tx.title}`}
            >
              <Pencil size={14} />
            </button>
          ) : null}
          {onDelete ? (
            <button
              type="button"
              className="row-action danger"
              onClick={() => onDelete(tx)}
              aria-label={`Delete ${tx.title}`}
            >
              <Trash2 size={14} />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export default memo(TransactionRow)
