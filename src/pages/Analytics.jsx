import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartPie, Inbox } from 'lucide-react'
import { useFinance } from '../context/useFinance.js'
import { buildDailyBars, buildSeries } from '../utils/finance.js'
import { chartColors } from '../utils/chartTheme.js'
import { formatCompactCurrency, formatCurrency, formatDate } from '../utils/format.js'
import TrajectoryChart from '../components/finance/TrajectoryChart.jsx'

function DailyTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null
  const point = payload[0].payload
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{formatDate(point.date)}</div>
      <div className="chart-tooltip-row">
        <span>Spent</span>
        <strong>{formatCurrency(point.spend)}</strong>
      </div>
      <div className="chart-tooltip-row">
        <span>Daily plan</span>
        <strong>{formatCurrency(point.plan)}</strong>
      </div>
    </div>
  )
}

function CategoryTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null
  const point = payload[0]
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{point.name}</div>
      <div className="chart-tooltip-row">
        <span>Spent</span>
        <strong>{formatCurrency(point.value)}</strong>
      </div>
    </div>
  )
}

export default function Analytics() {
  const { financials, state, theme } = useFinance()
  const colors = chartColors(theme)
  const series = useMemo(() => buildSeries(state), [state])
  const bars = useMemo(() => buildDailyBars(state, 14), [state])
  const categories = financials.categoryTotals
  const hasSpend = financials.spent > 0

  return (
    <div className="page">
      <header className="page-head">
        <p className="page-kicker">Analytics</p>
        <h2 className="page-heading">Where the money is heading.</h2>
        <p className="page-lead">
          Your trajectory against an even plan, category mix, and a full balance reconciliation.
        </p>
      </header>

      <section className="card">
        <div className="card-head">
          <div>
            <h3>Cumulative spend vs plan</h3>
            <p>
              {financials.runwayDays}-day runway starting {formatDate(financials.startDate)} · each point is the
              total spent by that day
            </p>
          </div>
          <span className="tag">{formatCurrency(financials.spent)} spent</span>
        </div>
        <TrajectoryChart series={series} height={300} />
      </section>

      <div className="grid grid-2">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Daily spending</h3>
              <p>The last 14 days against your daily plan</p>
            </div>
            <span className="tag">{formatCurrency(financials.avgDaily)}/day avg</span>
          </div>

          {hasSpend ? (
            <div className="chart" style={{ height: 230 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bars} margin={{ top: 8, right: 6, left: -16, bottom: 0 }}>
                  <CartesianGrid stroke={colors.grid} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: colors.axis, fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    interval={1}
                  />
                  <YAxis
                    tick={{ fill: colors.axis, fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    width={52}
                    tickFormatter={(value) => formatCompactCurrency(value)}
                  />
                  <Tooltip content={<DailyTooltip />} cursor={{ fill: colors.cursor }} />
                  <ReferenceLine
                    y={bars[0]?.plan}
                    stroke={colors.plan}
                    strokeDasharray="4 4"
                    strokeWidth={1.4}
                  />
                  <Bar dataKey="spend" name="Spent" fill={colors.actual} radius={[6, 6, 0, 0]} maxBarSize={34} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="chart-empty">
              <Inbox size={22} />
              <span>No expenses in the last 14 days</span>
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Category mix</h3>
              <p>How your {formatCurrency(financials.spent)} was split</p>
            </div>
            {categories.length > 0 ? (
              <span className="tag">
                <ChartPie size={12} />
                {categories.length} categories
              </span>
            ) : null}
          </div>

          {categories.length > 0 ? (
            <div className="donut-grid">
              <div className="chart" style={{ height: 180 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categories}
                      dataKey="amount"
                      nameKey="label"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {categories.map((category) => (
                        <Cell key={category.id} fill={category.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CategoryTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="cat-list">
                {categories.slice(0, 5).map((category) => (
                  <div className="cat-row" key={category.id}>
                    <span
                      className="cat-icon"
                      style={{
                        color: category.color,
                        background: `color-mix(in srgb, ${category.color} 12%, var(--surface-2))`,
                        borderColor: `color-mix(in srgb, ${category.color} 26%, transparent)`,
                      }}
                    >
                      <category.icon size={16} />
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
                ))}
              </div>
            </div>
          ) : (
            <div className="chart-empty">
              <Inbox size={22} />
              <span>Log an expense to see the category mix</span>
            </div>
          )}
        </section>
      </div>

      <div className="grid grid-2">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Full breakdown</h3>
              <p>Every category, largest first</p>
            </div>
          </div>

          {categories.length > 0 ? (
            <div className="cat-list">
              {categories.map((category) => (
                <div className="cat-row" key={category.id}>
                  <span
                    className="cat-icon"
                    style={{
                      color: category.color,
                      background: `color-mix(in srgb, ${category.color} 12%, var(--surface-2))`,
                      borderColor: `color-mix(in srgb, ${category.color} 26%, transparent)`,
                    }}
                  >
                    <category.icon size={16} />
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
              ))}
            </div>
          ) : (
            <div className="chart-empty">
              <Inbox size={22} />
              <span>Nothing spent yet</span>
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Balance reconciliation</h3>
              <p>Where your balance stands and where it is heading</p>
            </div>
          </div>

          <div className="recon">
            <div className="recon-row">
              <span>Starting balance</span>
              <strong>{formatCurrency(financials.balance)}</strong>
            </div>
            <div className="recon-row">
              <span>Funds added later</span>
              <strong>+{formatCurrency(financials.fundsAdded)}</strong>
            </div>
            <div className="recon-row">
              <span>Total funds</span>
              <strong>{formatCurrency(financials.totalFunds)}</strong>
            </div>
            <div className="recon-row">
              <span>Expenses ({financials.expenseCount})</span>
              <strong className="neg">−{formatCurrency(financials.spent)}</strong>
            </div>
            <div className="recon-row">
              <span>Moved to savings ({financials.savingsCount})</span>
              <strong>−{formatCurrency(financials.saved)}</strong>
            </div>
            <div className="recon-row total">
              <span>Balance remaining</span>
              <strong>{formatCurrency(financials.remaining)}</strong>
            </div>
            <div className="recon-row" style={{ marginTop: 10 }}>
              <span>
                Projected on day {financials.runwayDays}
                {financials.depletionDate ? ` · money lasts to ${formatDate(financials.depletionDate)}` : ''}
              </span>
              <strong style={{ color: financials.projectedEnd < 0 ? 'var(--danger)' : undefined }}>
                {formatCurrency(financials.projectedEnd)}
              </strong>
            </div>
            <div className="recon-row">
              <span>Safe to spend per day</span>
              <strong>{formatCurrency(financials.safePerDay)}</strong>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
