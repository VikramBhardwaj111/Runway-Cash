import { useState } from 'react'
import { ArrowRight, PiggyBank, Trash2 } from 'lucide-react'
import { useFinance } from '../context/useFinance.js'
import { formatCurrency, relativeDay } from '../utils/format.js'

export default function Savings({ onDelete }) {
  const { financials, addSaving } = useFinance()
  const [amount, setAmount] = useState('')

  const suggested = Math.max(0, Math.round(financials.todayLeft))
  const ceiling = Math.max(0, financials.remaining)
  const quick = [...new Set([Math.round(suggested / 2), suggested, 500].filter((value) => value > 0 && value <= ceiling))]
  const entries = financials.savingsEntries || []
  const average = financials.savingsDays > 0 ? financials.saved / financials.savingsDays : 0
  const coveredDays = Math.max(
    1,
    Math.round(financials.saved / Math.max(1, financials.plannedPerDay || financials.safePerDay || 1))
  )

  const handleSave = (event) => {
    event.preventDefault()
    if (addSaving(amount, 'Saved today')) setAmount('')
  }

  return (
    <div className="page">
      <header className="page-head">
        <p className="page-kicker">Savings</p>
        <h2 className="page-heading">Keep what you don&rsquo;t spend.</h2>
        <p className="page-lead">
          Set aside the money you didn&rsquo;t use today. It stays yours — it just stops counting as
          spendable runway, so the rest has to cover fewer days.
        </p>
      </header>

      <section className="save-hero">
        <div>
          <p className="save-label">In your savings pot</p>
          <p className="save-total">{formatCurrency(financials.saved)}</p>
          <p className="save-meta">
            {financials.savingsCount} transfer{financials.savingsCount === 1 ? '' : 's'} on{' '}
            {financials.savingsDays} day{financials.savingsDays === 1 ? '' : 's'} · kept out of your
            spendable balance
          </p>
        </div>

        <div className="save-hero-side">
          <div>
            <span>Spendable balance</span>
            <strong>{formatCurrency(financials.remaining)}</strong>
          </div>
          <div>
            <span>Safe per day</span>
            <strong>{formatCurrency(financials.safePerDay)}</strong>
          </div>
          <div>
            <span>Saved today</span>
            <strong>{formatCurrency(financials.todaySaved)}</strong>
          </div>
        </div>
      </section>

      <div className="grid grid-2">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Save today</h3>
              <p>Move what you didn&rsquo;t spend out of the runway</p>
            </div>
            <span className="tag">
              <PiggyBank size={12} />
              Daily pot
            </span>
          </div>

          <div className="save-rows">
            <div className="save-row-line">
              <span>Today&rsquo;s allowance</span>
              <strong>{formatCurrency(financials.safePerDay)}</strong>
            </div>
            <div className="save-row-line">
              <span>Spent today</span>
              <strong>−{formatCurrency(financials.todaySpent)}</strong>
            </div>
            <div className="save-row-line">
              <span>Unspent so far</span>
              <strong>{formatCurrency(financials.todayLeft)}</strong>
            </div>
          </div>

          <form className="save-form" onSubmit={handleSave}>
            <label className="label" htmlFor="save-amount">
              Amount to set aside
            </label>
            <div className="amount-field">
              <span>₹</span>
              <input
                id="save-amount"
                type="number"
                inputMode="decimal"
                min="1"
                step="1"
                placeholder={String(suggested)}
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
            </div>

            {quick.length > 0 ? (
              <div className="chips">
                {quick.map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={`chip ${Number(amount) === value ? 'is-active' : ''}`}
                    onClick={() => setAmount(String(value))}
                  >
                    {value === suggested ? `${formatCurrency(value)} · today’s left` : formatCurrency(value)}
                  </button>
                ))}
              </div>
            ) : null}

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={!Number(amount) || Number(amount) <= 0}
            >
              Move to savings
              <ArrowRight size={15} />
            </button>
            <p className="hint">
              The money stays yours. It just leaves the balance the runway is calculated from.
            </p>
          </form>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Pot at a glance</h3>
              <p>How your set-aside habit is building</p>
            </div>
          </div>

          <div className="stat-strip save-stats">
            <div className="stat-cell">
              <span>Transfers</span>
              <strong>{financials.savingsCount}</strong>
            </div>
            <div className="stat-cell">
              <span>Days saved</span>
              <strong>{financials.savingsDays}</strong>
            </div>
            <div className="stat-cell">
              <span>Average</span>
              <strong>{formatCurrency(average)}</strong>
            </div>
          </div>

          <div className="save-note">
            <PiggyBank size={16} />
            <p>
              Saving {formatCurrency(financials.todayLeft)} a day for the remaining{' '}
              {financials.daysLeft} day{financials.daysLeft === 1 ? '' : 's'} would put{' '}
              <strong>{formatCurrency(financials.todayLeft * financials.daysLeft)}</strong> aside by the
              end of this runway.
            </p>
          </div>

          {financials.saved > 0 ? (
            <p className="hint" style={{ marginTop: 12 }}>
              Your pot now covers about {coveredDays} day{coveredDays === 1 ? '' : 's'} of your usual
              spending plan.
            </p>
          ) : null}
        </section>
      </div>

      <section className="card">
        <div className="card-head">
          <div>
            <h3>Savings ledger</h3>
            <p>
              {entries.length === 0
                ? 'Nothing set aside yet'
                : `${entries.length} transfer${entries.length === 1 ? '' : 's'} out of your balance`}
            </p>
          </div>
          {financials.saved > 0 ? <span className="tag">{formatCurrency(financials.saved)} total</span> : null}
        </div>

        {entries.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">
              <PiggyBank size={20} />
            </div>
            <p className="empty-title">No savings yet</p>
            <p className="empty-text">
              On a day you spend less than your allowance, move the difference here. Small amounts,
              every day, add up quickly.
            </p>
          </div>
        ) : (
          <div className="save-list">
            {entries.map((entry) => (
              <div className="save-item" key={entry.id}>
                <span className="save-icon">
                  <PiggyBank size={16} />
                </span>
                <div className="save-main">
                  <div className="save-title">{entry.title}</div>
                  <div className="save-date">
                    {relativeDay(entry.date)} · moved out of the runway
                  </div>
                </div>
                <span className="save-amount">+{formatCurrency(entry.amount)}</span>
                {onDelete ? (
                  <button
                    type="button"
                    className="row-action danger"
                    onClick={() => onDelete(entry)}
                    aria-label={`Delete saving ${formatCurrency(entry.amount)}`}
                  >
                    <Trash2 size={14} />
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
