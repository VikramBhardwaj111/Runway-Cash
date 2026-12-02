import { useMemo, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  ChevronRight,
  Compass,
  Download,
  Gauge,
  Plus,
  Receipt,
  Share2,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  Wallet,
  X,
} from 'lucide-react'
import { useFinance } from '../context/useFinance.js'
import { buildSeries, sortTransactions } from '../utils/finance.js'
import { formatCurrency, formatDate } from '../utils/format.js'
import ShareCard from '../components/finance/ShareCard.jsx'
import TrajectoryChart from '../components/finance/TrajectoryChart.jsx'
import TransactionRow from '../components/finance/TransactionRow.jsx'

const INSIGHT_ICONS = { good: ShieldCheck, warn: AlertTriangle, bad: AlertCircle, info: Sparkles }
const BACKUP_PROMPT_KEY = 'runway_backup_prompt_v1'

export default function Dashboard({
  onAddExpense,
  onOpenSimulator,
  onUpdateBalance,
  onStartTour,
  showTour,
}) {
  const { financials, state, setActiveTab, exportData } = useFinance()
  const [shareOpen, setShareOpen] = useState(false)
  const [backupDismissed, setBackupDismissed] = useState(() => {
    try {
      return localStorage.getItem(BACKUP_PROMPT_KEY) === 'done'
    } catch {
      return true
    }
  })
  const showBackupPrompt = state.transactions.length >= 3 && !backupDismissed

  const dismissBackupPrompt = () => {
    setBackupDismissed(true)
    try {
      localStorage.setItem(BACKUP_PROMPT_KEY, 'done')
    } catch {
      /* storage can be unavailable in private mode */
    }
  }
  const series = useMemo(() => buildSeries(state), [state])
  const recent = useMemo(
    () => sortTransactions(state.transactions.filter((tx) => tx.type !== 'saving')).slice(0, 5),
    [state.transactions]
  )
  const topCategories = financials.categoryTotals.slice(0, 5)
  const usagePercent = Math.round(financials.usage * 100)

  return (
    <div className="page">
      {financials.isExhausted ? (
        <div className="banner banner-bad" style={{ marginTop: 18 }}>
          <AlertTriangle size={17} />
          <span>
            <strong>Your balance is used up.</strong> New expenses push it below zero — update the
            balance when money comes in.
          </span>
        </div>
      ) : null}

      <section className="hero">
        <p className="hero-eyebrow">
          <span className="dot-live" />
          Day {financials.dayNumber} of {financials.runwayDays} · {financials.daysLeft} days left
        </p>

        <h1 className="hero-title">Your money, in plain sight.</h1>

        <p className="hero-price-label">Balance remaining</p>
        <p className={`hero-amount ${financials.isExhausted ? 'is-negative' : ''}`}>
          {formatCurrency(financials.remaining)}
        </p>
        <p className="hero-sub">
          {formatCurrency(financials.totalFunds)} added · {formatCurrency(financials.spent)} spent ·{' '}
          {financials.expenseCount} {financials.expenseCount === 1 ? 'expense' : 'expenses'}
          {financials.saved > 0 ? ` · ${formatCurrency(financials.saved)} in savings` : ''}
        </p>

        <div className="hero-bar">
          <div className={`track ${usagePercent > 90 ? 'track-bad' : usagePercent > 75 ? 'track-warn' : ''}`}>
            <span style={{ width: `${Math.min(100, usagePercent)}%` }} />
          </div>
          <div className="hero-bar-legend">
            <span>{usagePercent}% of your funds used</span>
            <span>
              {financials.depletionDate
                ? `Lasts to ${formatDate(financials.depletionDate)}`
                : 'No spending yet'}
            </span>
          </div>
        </div>

        <div className="hero-actions">
          <button type="button" className="btn btn-primary" onClick={onAddExpense}>
            <Plus size={16} />
            Log an expense
          </button>
          <button type="button" className="btn btn-link" onClick={onOpenSimulator}>
            Can I afford it?
            <ChevronRight size={14} />
          </button>
          <button type="button" className="btn btn-link" onClick={() => setShareOpen(true)}>
            <Share2 size={14} />
            Share my runway
          </button>
          {showTour ? (
            <button type="button" className="btn btn-link hero-tour" onClick={onStartTour}>
              <Compass size={14} />
              Take the 30-second tour
            </button>
          ) : null}
        </div>

        <button type="button" className="hero-update" onClick={onUpdateBalance}>
          Update balance
          <ChevronRight size={14} />
        </button>
      </section>

      <section className="specs">
        <div className="spec">
          <span className="spec-value">{formatCurrency(financials.safePerDay)}</span>
          <span className="spec-label">Safe to spend per day</span>
        </div>
        <div className="spec">
          <span className="spec-value">{formatCurrency(financials.spent)}</span>
          <span className="spec-label">Spent so far</span>
        </div>
        <div className="spec">
          <span className={`spec-value ${financials.projectedEnd < 0 ? 'is-bad' : ''}`}>
            {formatCurrency(financials.projectedEnd)}
          </span>
          <span className="spec-label">Projected on day {financials.runwayDays}</span>
        </div>
        <div className="spec">
          <span className="spec-value">
            {financials.health.score}
            <small>/100</small>
          </span>
          <span className="spec-label">{financials.health.grade} health</span>
        </div>
      </section>

      {showBackupPrompt ? (
        <div className="nudge">
          <span className="nudge-icon">
            <Download size={15} />
          </span>
          <div className="nudge-copy">
            <strong>Keep a copy of this runway</strong>
            <span>
              Everything lives in this browser. One backup file means a cleared cache can’t take it
              away.
            </span>
          </div>
          <button type="button" className="btn btn-soft btn-sm" onClick={exportData}>
            Download backup
          </button>
          <button
            type="button"
            className="icon-btn nudge-close"
            onClick={dismissBackupPrompt}
            aria-label="Dismiss backup reminder"
          >
            <X size={14} />
          </button>
        </div>
      ) : null}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 26 }}>
        <div className="grid grid-2">
          <section className="card">
            <div className="card-head">
              <div>
                <h3>Burn trajectory</h3>
                <p>Cumulative spend against an even daily plan</p>
              </div>
              <span className="tag">{formatCurrency(financials.avgDaily)}/day avg</span>
            </div>
            <TrajectoryChart series={series} height={238} />
          </section>

          <section className="card">
            <div className="card-head">
              <div>
                <h3>Where the money goes</h3>
                <p>All expenses grouped by category</p>
              </div>
              {topCategories.length > 0 ? (
                <button type="button" className="btn btn-link btn-sm" onClick={() => setActiveTab('analytics')}>
                  See analytics
                  <ChevronRight size={13} />
                </button>
              ) : null}
            </div>

            {topCategories.length === 0 ? (
              <div className="empty">
                <div className="empty-icon">
                  <Receipt size={18} />
                </div>
                <p className="empty-title">Nothing spent yet</p>
                <p className="empty-text">
                  Log your first expense and this fills with categories, amounts and shares.
                </p>
              </div>
            ) : (
              <div className="cat-list">
                {topCategories.map((category) => {
                  const Icon = category.icon
                  return (
                    <div className="cat-row" key={category.id}>
                      <span
                        className="cat-icon"
                        style={{
                          color: category.color,
                          background: `color-mix(in srgb, ${category.color} 14%, var(--surface))`,
                        }}
                      >
                        <Icon size={16} />
                      </span>
                      <div className="cat-main">
                        <div className="cat-top">
                          <span className="cat-name">{category.label}</span>
                          <span className="cat-share">{Math.round(category.share * 100)}%</span>
                        </div>
                        <div className="cat-bar">
                          <span
                            style={{
                              width: `${Math.max(3, category.share * 100)}%`,
                              background: category.color,
                            }}
                          />
                        </div>
                      </div>
                      <span className="cat-amount">{formatCurrency(category.amount)}</span>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>

        <div className="grid grid-2">
          <section className="card">
            <div className="card-head">
              <div>
                <h3>Financial health</h3>
                <p>Four checks on how your runway is going</p>
              </div>
              <span
                className={`badge badge-${financials.health.tone === 'good' ? 'good' : financials.health.tone === 'warn' ? 'warn' : 'bad'}`}
              >
                {financials.health.grade}
              </span>
            </div>

            <div className="health-score">
              <strong>{financials.health.score}</strong>
              <span>/ 100</span>
            </div>
            <div className="track health-track">
              <span style={{ width: `${financials.health.score}%` }} />
            </div>

            <div className="health-rows">
              {financials.health.factors.map((factor) => (
                <div className={`health-row tone-${factor.tone}`} key={factor.label}>
                  <span className="health-row-label">{factor.label}</span>
                  <span className="health-row-value">{factor.text}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <div>
                <h3>What to watch</h3>
                <p>Calculated from your own numbers</p>
              </div>
            </div>

            <ul className="insights">
              {financials.insights.length > 0 ? (
                financials.insights.map((insight) => {
                  const Icon = INSIGHT_ICONS[insight.tone] || Sparkles
                  return (
                    <li className={`insight tone-${insight.tone}`} key={insight.id}>
                      <Icon size={16} />
                      <div>
                        <strong>{insight.title}</strong>
                        <p>{insight.message}</p>
                      </div>
                    </li>
                  )
                })
              ) : (
                <li className="insight tone-good">
                  <ShieldCheck size={16} />
                  <div>
                    <strong>Runway is level</strong>
                    <p>No warnings right now. Keep logging expenses and this panel flags any drift.</p>
                  </div>
                </li>
              )}
            </ul>
          </section>
        </div>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Recent activity</h3>
              <p>
                {state.transactions.length === 0
                  ? 'Nothing logged yet'
                  : `${state.transactions.length} entr${state.transactions.length === 1 ? 'y' : 'ies'} in this runway`}
              </p>
            </div>
            <button type="button" className="btn btn-link btn-sm" onClick={() => setActiveTab('expenses')}>
              View all
              <ChevronRight size={13} />
            </button>
          </div>

          {recent.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">
                <Gauge size={18} />
              </div>
              <p className="empty-title">No expenses yet</p>
              <p className="empty-text">
                Your balance is untouched. Log your first expense — a coffee counts — and every number
                here comes alive.
              </p>
              <button type="button" className="btn btn-primary btn-sm" onClick={onAddExpense}>
                <Plus size={14} />
                Add expense
              </button>
            </div>
          ) : (
            <div className="list">
              {recent.map((tx) => (
                <TransactionRow key={tx.id} tx={tx} />
              ))}
            </div>
          )}
        </section>
      </div>

      <p
        style={{
          marginTop: 26,
          color: 'var(--text-3)',
          fontSize: 11.5,
          textAlign: 'center',
        }}
      >
        <Wallet size={12} style={{ verticalAlign: '-2px', marginRight: 5 }} />
        Runway Cash keeps everything in this browser. <TrendingDown size={12} style={{ verticalAlign: '-2px', margin: '0 4px' }} />
        Nothing leaves your device.
      </p>

      <ShareCard open={shareOpen} onClose={() => setShareOpen(false)} />
    </div>
  )
}
