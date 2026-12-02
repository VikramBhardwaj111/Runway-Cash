import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useFinance } from '../../context/useFinance.js'
import { chartColors } from '../../utils/chartTheme.js'
import { formatCompactCurrency, formatCurrency } from '../../utils/format.js'

function TrajectoryTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null
  const point = payload[0].payload

  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">
        Day {point.day} · {point.shortLabel}
      </div>
      {payload
        .filter((entry) => entry.value !== null && entry.value !== undefined)
        .map((entry) => (
          <div className="chart-tooltip-row" key={entry.dataKey}>
            <span>{entry.name}</span>
            <strong>{formatCurrency(entry.value)}</strong>
          </div>
        ))}
    </div>
  )
}

export default function TrajectoryChart({ series, height = 250 }) {
  const { theme } = useFinance()
  const colors = chartColors(theme)
  const hasActivity = series.some((point) => (point.actual || 0) > 0)

  return (
    <div>
      <div className="chart" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series} margin={{ top: 8, right: 6, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="fillActual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colors.actual} stopOpacity={0.32} />
                <stop offset="100%" stopColor={colors.actual} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="fillProjected" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colors.projected} stopOpacity={0.18} />
                <stop offset="100%" stopColor={colors.projected} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={colors.grid} vertical={false} />
            <XAxis
              dataKey="shortLabel"
              tick={{ fill: colors.axis, fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              minTickGap={26}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: colors.axis, fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              width={54}
              tickFormatter={(value) => formatCompactCurrency(value)}
            />
            <Tooltip content={<TrajectoryTooltip />} cursor={{ stroke: colors.grid }} />
            <Area
              type="monotone"
              dataKey="plan"
              name="Even plan"
              stroke={colors.plan}
              strokeDasharray="4 4"
              strokeWidth={1.4}
              fill="none"
              dot={false}
              activeDot={false}
            />
            <Area
              type="monotone"
              dataKey="projected"
              name="Projected"
              stroke={colors.projected}
              strokeWidth={1.8}
              fill="url(#fillProjected)"
              dot={false}
              connectNulls={false}
            />
            <Area
              type="monotone"
              dataKey="actual"
              name="Spent"
              stroke={colors.actual}
              strokeWidth={2.4}
              fill="url(#fillActual)"
              dot={false}
              connectNulls={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-legend">
        <span>
          <span className="legend-line" style={{ background: colors.actual }} />
          Actual spend
        </span>
        <span>
          <span className="legend-line" style={{ background: colors.projected }} />
          Projected at your pace
        </span>
        <span>
          <span className="legend-line" style={{ background: colors.plan }} />
          Even plan
        </span>
        {!hasActivity ? <span>· no expenses logged yet</span> : null}
      </div>
    </div>
  )
}
