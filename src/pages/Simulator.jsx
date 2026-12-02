import { useMemo, useState } from 'react'
import { ArrowRight, HelpCircle, ShieldCheck, TriangleAlert } from 'lucide-react'
import { CATEGORIES, DEFAULT_CATEGORY, QUICK_AMOUNTS, getCategory } from '../data/constants.js'
import { useFinance } from '../context/useFinance.js'
import { simulatePurchase } from '../utils/finance.js'
import { formatCurrency, todayISO } from '../utils/format.js'

function formatDelta(value, money) {
  const rounded = Math.round(value)
  if (rounded === 0) return '0'
  const sign = rounded > 0 ? '+' : '−'
  return money ? `${sign}${formatCurrency(Math.abs(rounded))}` : `${sign}${Math.abs(rounded)} pts`
}

export default function Simulator() {
  const { state, financials, addTransaction } = useFinance()
  const [amount, setAmount] = useState('')
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState(DEFAULT_CATEGORY)

  const result = useMemo(() => {
    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0) return null
    return simulatePurchase(state, value)
  }, [state, amount])

  const selectedCategory = getCategory(category)

  const handleLog = () => {
    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0) return
    addTransaction({
      title: title.trim() || `${selectedCategory.label} purchase`,
      amount: value,
      category,
      type: 'expense',
      date: todayISO(),
    })
    setAmount('')
    setTitle('')
  }

  const rows = result
    ? [
        { label: 'Money left', before: result.before.remaining, after: result.after.remaining, money: true },
        { label: 'Safe per day', before: result.before.safePerDay, after: result.after.safePerDay, money: true },
        {
          label: 'Projected end',
          before: result.before.projectedEnd,
          after: result.after.projectedEnd,
          money: true,
        },
        { label: 'Health score', before: result.before.health, after: result.after.health, money: false },
      ]
    : []

  return (
    <div className="page">
      <header className="page-head">
        <p className="page-kicker">Affordability</p>
        <h2 className="page-heading">Ask before you buy.</h2>
        <p className="page-lead">
          Test any purchase against your real balance. Nothing is recorded until you choose to log it.
        </p>
      </header>

      <div className="grid grid-2">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Test a purchase</h3>
              <p>Nothing is recorded until you press log</p>
            </div>
            <span className="tag">
              <ShieldCheck size={12} />
              Sandbox
            </span>
          </div>

          <div className="field">
            <label className="label" htmlFor="sim-amount">
              Amount
            </label>
            <div className="amount-field">
              <span>₹</span>
              <input
                id="sim-amount"
                type="number"
                inputMode="decimal"
                min="1"
                step="1"
                placeholder="0"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                autoFocus
              />
            </div>
            <div className="chips">
              {QUICK_AMOUNTS.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`chip ${Number(amount) === value ? 'is-active' : ''}`}
                  onClick={() => setAmount(String(value))}
                >
                  {formatCurrency(value)}
                </button>
              ))}
            </div>
          </div>

          <div className="field" style={{ marginTop: 16 }}>
            <label className="label" htmlFor="sim-title">
              What is it? (optional)
            </label>
            <input
              id="sim-title"
              className="input"
              type="text"
              maxLength={80}
              placeholder="New headphones, weekend trip…"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>

          <div className="field" style={{ marginTop: 16 }}>
            <span className="label">Category</span>
            <div className="chips">
              {CATEGORIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`chip ${category === item.id ? 'is-active' : ''}`}
                  onClick={() => setCategory(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="sim-total">
            <span>Safe to spend right now</span>
            <strong>{formatCurrency(financials.safePerDay)}/day</strong>
          </div>
        </section>

        <section className="card">
          {!result ? (
            <div className="empty" style={{ padding: '48px 22px', height: '100%' }}>
              <div className="empty-icon">
                <HelpCircle size={20} />
              </div>
              <p className="empty-title">Type an amount to test it</p>
              <p className="empty-text">
                Runway Cash checks the purchase against your real balance — money left, safe daily spend,
                projected end and health score — before anything is recorded.
              </p>
            </div>
          ) : (
            <>
              <div className={`verdict tone-${result.verdict.tone}`}>
                <div className="verdict-top">
                  <span className="verdict-label">
                    {result.verdict.tone === 'good' ? <ShieldCheck size={14} /> : <TriangleAlert size={14} />}
                    {result.verdict.label}
                  </span>
                  <span className="badge badge-neutral">{formatCurrency(result.amount)}</span>
                </div>
                <h3>{result.verdict.headline}</h3>
                <p>{result.verdict.message}</p>
              </div>

              <div className="matrix">
                <div className="matrix-row head">
                  <span>After this</span>
                  <span className="matrix-num">Now</span>
                  <span className="matrix-num">After</span>
                  <span className="delta">Change</span>
                </div>
                {rows.map((row) => {
                  const change = row.after - row.before
                  return (
                    <div className="matrix-row" key={row.label}>
                      <span className="matrix-label">{row.label}</span>
                      <span className="matrix-num">
                        {row.money ? formatCurrency(row.before) : Math.round(row.before)}
                      </span>
                      <span className="matrix-num after">
                        {row.money ? formatCurrency(row.after) : Math.round(row.after)}
                      </span>
                      <span className={`delta ${change < 0 ? 'neg' : change > 0 ? 'pos' : ''}`}>
                        {formatDelta(change, row.money)}
                      </span>
                    </div>
                  )
                })}
              </div>

              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 16 }}
                onClick={handleLog}
              >
                {result.verdict.tone === 'bad'
                  ? 'Log it anyway'
                  : `Log ${formatCurrency(result.amount)} as an expense`}
                <ArrowRight size={15} />
              </button>
              <p className="hint" style={{ marginTop: 8, textAlign: 'center' }}>
                This records a real entry in your ledger and updates your balance.
              </p>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
