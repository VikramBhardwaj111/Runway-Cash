import { useState } from 'react'
import { ArrowRight, LineChart, Sparkles, Target } from 'lucide-react'
import { RUNWAY_CASH_PRESETS } from '../data/constants'
import { useFinance } from '../context/useFinance'
import Logo from './Logo'
import { formatCompactCurrency, todayISO } from '../utils/format'

const STARTING_AMOUNTS = [2000, 5000, 10000, 25000]

export default function Onboarding() {
  const { startRunway } = useFinance()
  const [amount, setAmount] = useState('')
  const [days, setDays] = useState(30)
  const [startDate, setStartDate] = useState(todayISO())
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0) {
      setError('Enter the amount of money you actually have available.')
      return
    }
    setError('')
    startRunway({ amount: value, days, startDate })
  }

  return (
    <div className="onboard">
      <section className="onboard-card rise">
        <div className="onboard-brand">
          <Logo size={32} />
          <span className="brand-name">Runway Cash</span>
        </div>

        <h1 className="onboard-title">Set up your runway</h1>
        <p className="onboard-sub">
          Add the money you have right now. Runway Cash keeps a live balance and shows how long it
          lasts as you spend. No sample data, nothing to connect.
        </p>

        <form className="ob-form" onSubmit={handleSubmit}>
          <div className="field">
            <label className="label" htmlFor="start-amount">
              Money available
            </label>
            <div className="amount-field">
              <span>₹</span>
              <input
                id="start-amount"
                type="number"
                inputMode="decimal"
                min="1"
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
            <div className="chips">
              {STARTING_AMOUNTS.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`chip ${Number(amount) === value ? 'is-active' : ''}`}
                  onClick={() => setAmount(String(value))}
                >
                  {formatCompactCurrency(value)}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label className="label" htmlFor="start-days">
              How long should it last?
            </label>
            <div className="chips">
              {RUNWAY_CASH_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`chip ${days === preset ? 'is-active' : ''}`}
                  onClick={() => setDays(preset)}
                >
                  {preset} days
                </button>
              ))}
            </div>
          </div>

          <div className="form-grid">
            <div className="field">
              <label className="label" htmlFor="start-days-input">
                Days
              </label>
              <input
                id="start-days-input"
                className="input num"
                type="number"
                min="1"
                max="365"
                value={days}
                onChange={(event) => setDays(Math.max(1, Math.min(365, Number(event.target.value) || 1)))}
              />
            </div>
            <div className="field">
              <label className="label" htmlFor="start-date">
                Start date
              </label>
              <input
                id="start-date"
                className="input"
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
              />
            </div>
          </div>

          {error ? <div className="banner banner-bad">{error}</div> : null}

          <button type="submit" className="btn btn-primary btn-block">
            Start tracking
            <ArrowRight size={15} />
          </button>

          <p className="onboard-fine">Saved automatically in this browser · no account needed</p>
        </form>
      </section>

      <div className="onboard-hints">
        <span className="onboard-hint">
          <Target size={12} />
          Balance down to zero
        </span>
        <span className="onboard-hint">
          <LineChart size={12} />
          Instant charts
        </span>
        <span className="onboard-hint">
          <Sparkles size={12} />
          Affordability check
        </span>
      </div>
    </div>
  )
}
