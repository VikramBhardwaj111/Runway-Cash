import { useState } from 'react'
import { ArrowRight, ChevronDown, LineChart, Sparkles, Target } from 'lucide-react'
import { RUNWAY_CASH_PRESETS } from '../data/constants.js'
import { useFinance } from '../context/useFinance.js'
import Logo from '../components/ui/Logo.jsx'
import { formatCompactCurrency, formatCurrency, todayISO } from '../utils/format.js'

const STARTING_AMOUNTS = [2000, 5000, 10000, 25000]

export default function Onboarding() {
  const { startRunway } = useFinance()
  const [amount, setAmount] = useState('')
  const [days, setDays] = useState(30)
  const [showLength, setShowLength] = useState(false)
  const [error, setError] = useState('')

  const value = Number(amount)
  const perDay = Number.isFinite(value) && value > 0 ? Math.round(value / days) : 0

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!Number.isFinite(value) || value <= 0) {
      setError('Enter the amount of money you actually have available.')
      return
    }
    setError('')
    startRunway({ amount: value, days, startDate: todayISO() })
  }

  return (
    <div className="onboard">
      <section className="onboard-card rise">
        <div className="onboard-brand">
          <Logo size={32} />
          <span className="brand-name">Runway Cash</span>
        </div>

        <h1 className="onboard-title">How much do you have right now?</h1>
        <p className="onboard-sub">
          One number and you are in. Runway Cash turns it into a daily allowance and a live balance
          that counts down as you spend.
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
              {STARTING_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`chip ${Number(amount) === preset ? 'is-active' : ''}`}
                  onClick={() => setAmount(String(preset))}
                >
                  {formatCompactCurrency(preset)}
                </button>
              ))}
            </div>

            <p className="ob-preview" aria-live="polite">
              {perDay > 0 ? (
                <>
                  That’s about <strong>{formatCurrency(perDay)}</strong> a day for {days} days.
                </>
              ) : (
                'Your safe daily spend appears here as you type.'
              )}
            </p>
          </div>

          <button
            type="button"
            className={`ob-toggle ${showLength ? 'is-open' : ''}`}
            onClick={() => setShowLength((current) => !current)}
            aria-expanded={showLength}
          >
            <span>
              Runway length · <strong>{days} days</strong>
            </span>
            <ChevronDown size={15} />
          </button>

          {showLength ? (
            <div className="ob-length">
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
              <div className="field">
                <label className="label" htmlFor="start-days-input">
                  Custom days
                </label>
                <input
                  id="start-days-input"
                  className="input num"
                  type="number"
                  min="1"
                  max="365"
                  value={days}
                  onChange={(event) =>
                    setDays(Math.max(1, Math.min(365, Number(event.target.value) || 1)))
                  }
                />
              </div>
            </div>
          ) : null}

          {error ? <div className="banner banner-bad">{error}</div> : null}

          <button type="submit" className="btn btn-primary btn-block">
            See my runway
            <ArrowRight size={15} />
          </button>

          <p className="onboard-fine">
            Saved in this browser · no account · you can change any of this later
          </p>

          <a className="onboard-guide" href="./how-long-will-my-money-last.html">
            Not sure how a runway works? Read the 1-minute guide →
          </a>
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
