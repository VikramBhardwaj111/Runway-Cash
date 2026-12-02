import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Download, Moon, RotateCcw, Sun, Upload, Wallet } from 'lucide-react'
import { RUNWAY_CASH_PRESETS } from '../data/constants.js'
import { useFinance } from '../context/useFinance.js'
import { formatCurrency, formatLongDate } from '../utils/format.js'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'

export default function Settings({ onUpdateBalance, onStartTour }) {
  const {
    state,
    financials,
    addFunds,
    updateSettings,
    exportData,
    importData,
    resetAll,
    theme,
    toggleTheme,
    savedAt,
    lastBackupAt,
  } = useFinance()

  const [balance, setBalance] = useState(String(state.balance))
  const [funds, setFunds] = useState('')
  const [days, setDays] = useState(String(state.runwayDays))
  const [startDate, setStartDate] = useState(state.startDate)
  const [resetOpen, setResetOpen] = useState(false)
  const fileRef = useRef(null)

  useEffect(() => {
    setBalance(String(state.balance))
    setDays(String(state.runwayDays))
    setStartDate(state.startDate)
  }, [state.balance, state.runwayDays, state.startDate])

  const handleBalance = (event) => {
    event.preventDefault()
    updateSettings({ balance: Number(balance) || 0 })
  }

  const handleFunds = (event) => {
    event.preventDefault()
    if (addFunds(funds, 'Funds added')) setFunds('')
  }

  const handleRunway = (event) => {
    event.preventDefault()
    updateSettings({ runwayDays: Number(days), startDate })
  }

  const handleImport = (event) => {
    const file = event.target.files && event.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => importData(String(reader.result))
    reader.readAsText(file)
    event.target.value = ''
  }

  return (
    <div className="page">
      <header className="page-head">
        <p className="page-kicker">Settings</p>
        <h2 className="page-heading">Your runway, your rules.</h2>
        <p className="page-lead">
          Add money when it arrives, correct the balance, choose how long it should last — everything saves in this browser.
        </p>
      </header>

      <div className="grid grid-2">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Balance</h3>
              <p>The money this runway is built on</p>
            </div>
            <span className="tag">{formatCurrency(financials.totalFunds)} added</span>
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-title">Current balance</div>
              <div className="setting-sub">
                Correct the money you have right now. The difference is saved as one adjustment entry.
              </div>
            </div>
            <button type="button" className="btn btn-soft btn-sm" onClick={onUpdateBalance}>
              Update
            </button>
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-title">Starting balance</div>
              <div className="setting-sub">Correct this if you entered the wrong amount. Everything recalculates.</div>
            </div>
          </div>

          <form className="form-grid" onSubmit={handleBalance} style={{ marginBottom: 18 }}>
            <div className="field">
              <label className="label" htmlFor="setting-balance">
                Starting amount
              </label>
              <input
                id="setting-balance"
                className="input num"
                type="number"
                min="0"
                step="1"
                value={balance}
                onChange={(event) => setBalance(event.target.value)}
              />
            </div>
            <div className="field" style={{ justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-soft">
                Save balance
              </button>
            </div>
          </form>

          <div className="setting-row">
            <div>
              <div className="setting-title">Add funds</div>
              <div className="setting-sub">Money you receive later counts as income and extends the runway.</div>
            </div>
          </div>

          <form className="form-grid" onSubmit={handleFunds} style={{ marginTop: 14 }}>
            <div className="field">
              <label className="label" htmlFor="setting-funds">
                Amount to add
              </label>
              <input
                id="setting-funds"
                className="input num"
                type="number"
                min="1"
                step="1"
                placeholder="0"
                value={funds}
                onChange={(event) => setFunds(event.target.value)}
              />
            </div>
            <div className="field" style={{ justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary">
                <Wallet size={15} />
                Add funds
              </button>
            </div>
          </form>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Runway</h3>
              <p>How long your balance should last</p>
            </div>
            <span className="tag">
              Day {financials.dayNumber} of {financials.runwayDays}
            </span>
          </div>

          <form className="ob-form" onSubmit={handleRunway}>
            <div className="field">
              <span className="label">Length in days</span>
              <div className="chips">
                {RUNWAY_CASH_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`chip ${Number(days) === preset ? 'is-active' : ''}`}
                    onClick={() => setDays(String(preset))}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-grid">
              <div className="field">
                <label className="label" htmlFor="setting-days">
                  Custom days
                </label>
                <input
                  id="setting-days"
                  className="input num"
                  type="number"
                  min="1"
                  max="365"
                  value={days}
                  onChange={(event) => setDays(event.target.value)}
                />
              </div>
              <div className="field">
                <label className="label" htmlFor="setting-start">
                  Start date
                </label>
                <input
                  id="setting-start"
                  className="input"
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-soft" style={{ alignSelf: 'flex-start' }}>
              Save runway
            </button>

            <p className="hint">
              Started {formatLongDate(state.startDate)} · {financials.daysLeft} day
              {financials.daysLeft === 1 ? '' : 's'} remaining · safe spend {formatCurrency(financials.safePerDay)}/day
            </p>
          </form>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Appearance</h3>
              <p>Day and night themes</p>
            </div>
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-title">Dark mode</div>
              <div className="setting-sub">
                Currently using the {theme === 'dark' ? 'night' : 'day'} theme. Your choice is remembered.
              </div>
            </div>
            <button
              type="button"
              className={`switch ${theme === 'dark' ? 'is-on' : ''}`}
              onClick={toggleTheme}
              role="switch"
              aria-checked={theme === 'dark'}
              aria-label="Toggle dark mode"
            >
              <span />
            </button>
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-title">Theme</div>
              <div className="setting-sub">Switch any time — charts and cards adapt instantly.</div>
            </div>
            <span className="badge badge-neutral">
              {theme === 'dark' ? <Moon size={12} /> : <Sun size={12} />}
              {theme === 'dark' ? 'Night' : 'Day'}
            </span>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Your data</h3>
              <p>Stored only in this browser</p>
            </div>
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-title">Auto-save</div>
              <div className="setting-sub">
                Every change is stored in this browser immediately, so your balance and expenses are
                here the next time you open Runway Cash
                {savedAt
                  ? ` · last saved ${new Date(savedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`
                  : ''}
                .
              </div>
            </div>
            <span className="badge badge-good">
              <CheckCircle2 size={12} />
              Saved
            </span>
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-title">Backup</div>
              <div className="setting-sub">
                Download a JSON file with your balance, runway settings and every entry.
                {lastBackupAt
                  ? ` Last backup ${new Date(lastBackupAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} at ${new Date(lastBackupAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}.`
                  : ' No backup yet — this is the only copy.'}
              </div>
            </div>
            <button type="button" className="btn btn-soft btn-sm" onClick={exportData}>
              <Download size={14} />
              Export
            </button>
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-title">Restore</div>
              <div className="setting-sub">Load a backup file. This replaces what is currently stored.</div>
            </div>
            <button type="button" className="btn btn-soft btn-sm" onClick={() => fileRef.current?.click()}>
              <Upload size={14} />
              Import
            </button>
            <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={handleImport} />
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-title">Guided tour</div>
              <div className="setting-sub">Walk through every screen and feature again, start to finish.</div>
            </div>
            <button type="button" className="btn btn-soft btn-sm" onClick={onStartTour}>
              Replay the tour
            </button>
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-title">Start over</div>
              <div className="setting-sub">Clear the balance and every entry, then set up a fresh runway.</div>
            </div>
            <button type="button" className="btn btn-danger btn-sm" onClick={() => setResetOpen(true)}>
              <RotateCcw size={14} />
              Reset
            </button>
          </div>
        </section>
      </div>

      <section className="card">
        <div className="card-head">
          <div>
            <h3>At a glance</h3>
            <p>Everything in this runway right now</p>
          </div>
        </div>
        <div className="stat-strip">
          <div className="stat-cell">
            <span>Funds added</span>
            <strong>{formatCurrency(financials.totalFunds)}</strong>
          </div>
          <div className="stat-cell">
            <span>Expenses logged</span>
            <strong>{financials.expenseCount}</strong>
          </div>
          <div className="stat-cell">
            <span>Balance left</span>
            <strong>{formatCurrency(financials.remaining)}</strong>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={resetOpen}
        title="Reset this runway?"
        message="This removes your balance, every expense and all settings from this browser. Export a backup first if you want to keep the data."
        confirmLabel="Reset everything"
        onCancel={() => setResetOpen(false)}
        onConfirm={() => {
          resetAll()
          setResetOpen(false)
        }}
      />
    </div>
  )
}
