// Runway Cash calculation engine — pure functions, no React and no sample data.
// The model: you add funds once (plus optional later top-ups), then log what you spend.
// Everything else (days left, safe daily spend, projected balance, health) is derived.

import { getCategory } from '../data/constants.js'
import {
  addDays,
  daysBetween,
  formatCurrency,
  parseISODate,
  todayISO,
  weekdayShort,
} from './format.js'

export const STORAGE_KEY = 'runway_state_v1'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

const toNumber = (value) => {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

export function createEmptyState() {
  return {
    initialized: false,
    balance: 0,
    startDate: todayISO(),
    runwayDays: 30,
    transactions: [],
    createdAt: null,
  }
}

export function normalizeState(state) {
  const base = createEmptyState()
  if (!state || typeof state !== 'object') return base
  const transactions = Array.isArray(state.transactions)
    ? state.transactions
        .filter((tx) => tx && typeof tx === 'object')
        .map((tx) => ({
          id: tx.id || `tx-${Math.random().toString(36).slice(2, 10)}`,
          title: String(tx.title || 'Expense').slice(0, 80),
          amount: Math.abs(toNumber(tx.amount)),
          category: tx.category || 'other',
          type:
            tx.type === 'income' ? 'income' : tx.type === 'saving' ? 'saving' : 'expense',
          date: tx.date || base.startDate,
          note: String(tx.note || ''),
          createdAt: tx.createdAt || new Date().toISOString(),
        }))
        .filter((tx) => tx.amount > 0)
    : []

  return {
    ...base,
    initialized: Boolean(state.initialized),
    balance: Math.max(0, toNumber(state.balance)),
    startDate: state.startDate || base.startDate,
    runwayDays: clamp(Math.round(toNumber(state.runwayDays) || 30), 1, 365),
    transactions,
    createdAt: state.createdAt || null,
  }
}

function dailySpendMap(expenses) {
  const map = new Map()
  expenses.forEach((tx) => {
    const key = tx.date
    map.set(key, (map.get(key) || 0) + Math.abs(toNumber(tx.amount)))
  })
  return map
}

function buildHealth({
  spent,
  plannedToDate,
  safePerDay,
  plannedPerDay,
  remaining,
  totalFunds,
  dayNumber,
  dailySpend,
  daysLeft,
  saved,
}) {
  const factors = []
  let paceScore = 40
  let allowanceScore = 25
  let bufferScore = 20
  let consistencyScore = 15

  // 1. Pace (40) — spend against the linear plan for today.
  if (plannedToDate > 0 && spent > plannedToDate) {
    const over = spent / plannedToDate - 1
    paceScore = Math.round(clamp(40 - over * 90, 0, 40))
    factors.push({
      label: 'Spend pace',
      tone: over > 0.2 ? 'bad' : 'warn',
      text:
        over > 0.2
          ? `${Math.round(over * 100)}% ahead of your plan`
          : `Slightly ahead of plan (${formatCurrency(spent)} of ${formatCurrency(plannedToDate)})`,
    })
  } else {
    factors.push({
      label: 'Spend pace',
      tone: 'good',
      text: plannedToDate > 0 ? `${formatCurrency(Math.max(0, plannedToDate - spent))} under plan pace` : 'No spending recorded yet',
    })
  }

  // 2. Allowance (25) — what is left per day versus the plan.
  const allowanceRatio = plannedPerDay > 0 ? safePerDay / plannedPerDay : remaining > 0 ? 2 : 0
  if (remaining <= 0) allowanceScore = 0
  else if (allowanceRatio >= 1) allowanceScore = 25
  else if (allowanceRatio >= 0.75) allowanceScore = 20
  else if (allowanceRatio >= 0.5) allowanceScore = 14
  else if (allowanceRatio >= 0.25) allowanceScore = 7
  else allowanceScore = 2
  factors.push({
    label: 'Daily runway',
    tone: remaining <= 0 ? 'bad' : allowanceRatio >= 0.75 ? 'good' : 'warn',
    text:
      remaining <= 0
        ? 'Nothing left to spend'
        : `${formatCurrency(safePerDay)}/day safe for ${daysLeft} day${daysLeft === 1 ? '' : 's'}`,
  })

  // 3. Buffer (20) — share of the total funds still in hand.
  const bufferRatio = totalFunds > 0 ? clamp((remaining + saved) / totalFunds, 0, 1) : 0
  bufferScore = Math.round(clamp(bufferRatio / 0.5, 0, 1) * 20)
  factors.push({
    label: 'Buffer left',
    tone: bufferRatio >= 0.4 ? 'good' : bufferRatio >= 0.15 ? 'warn' : 'bad',
    text: `${Math.round(bufferRatio * 100)}% of your funds remain`,
  })

  // 4. Consistency (15) — days spent above the plan.
  let overspentDays = 0
  if (plannedPerDay > 0 && dailySpend.size > 0) {
    dailySpend.forEach((amount) => {
      if (amount > plannedPerDay * 1.25) overspentDays += 1
    })
  }
  if (dayNumber > 0) {
    consistencyScore = Math.round(clamp(1 - overspentDays / dayNumber, 0, 1) * 15)
  }
  factors.push({
    label: 'Consistency',
    tone: overspentDays === 0 ? 'good' : overspentDays <= 2 ? 'warn' : 'bad',
    text:
      overspentDays === 0
        ? 'No overspending days'
        : `${overspentDays} day${overspentDays === 1 ? '' : 's'} above your daily plan`,
  })

  const raw = paceScore + allowanceScore + bufferScore + consistencyScore
  const score = clamp(Math.round(raw), 0, 100)
  let grade = 'Critical'
  let tone = 'bad'
  if (score >= 80) {
    grade = 'Excellent'
    tone = 'good'
  } else if (score >= 60) {
    grade = 'Stable'
    tone = 'good'
  } else if (score >= 40) {
    grade = 'Tight'
    tone = 'warn'
  }

  return {
    score,
    grade,
    tone,
    factors,
    breakdown: [
      { label: 'Pace', score: paceScore, max: 40 },
      { label: 'Allowance', score: allowanceScore, max: 25 },
      { label: 'Buffer', score: bufferScore, max: 20 },
      { label: 'Consistency', score: consistencyScore, max: 15 },
    ],
  }
}

export function calculateFinancials(state, today = todayISO()) {
  const safeState = normalizeState(state)
  const transactions = safeState.transactions
  const expenses = transactions.filter((tx) => tx.type === 'expense')
  const incomes = transactions.filter((tx) => tx.type === 'income')
  const savingEntries = transactions.filter((tx) => tx.type === 'saving')

  const fundsAdded = incomes.reduce((sum, tx) => sum + tx.amount, 0)
  const spent = expenses.reduce((sum, tx) => sum + tx.amount, 0)
  const saved = savingEntries.reduce((sum, tx) => sum + tx.amount, 0)
  const totalFunds = safeState.balance + fundsAdded
  const remaining = totalFunds - spent - saved

  const runwayDays = safeState.runwayDays
  const startDate = safeState.startDate
  const elapsed = daysBetween(startDate, today) + 1
  const dayNumber = clamp(elapsed, 1, runwayDays)
  const daysLeft = Math.max(0, runwayDays - dayNumber + 1)
  const plannedPerDay = totalFunds > 0 ? totalFunds / runwayDays : 0
  const plannedToDate = plannedPerDay * dayNumber
  const safePerDay = remaining > 0 && daysLeft > 0 ? remaining / daysLeft : 0
  const avgDaily = spent / Math.max(1, dayNumber)
  const burnRatio = plannedToDate > 0 ? spent / plannedToDate : 0
  const burnVariance = spent - plannedToDate

  // With only a day or two of history a single purchase swings the projection wildly.
  // Blend the observed pace with the safe allowance until there is enough signal.
  const expectedDailySpend =
    spent === 0
      ? safePerDay
      : dayNumber <= 2
        ? Math.min(avgDaily, safePerDay || avgDaily)
        : avgDaily * 0.7 + safePerDay * 0.3
  const projectedRaw = remaining - expectedDailySpend * daysLeft
  const projectedEnd = Math.abs(projectedRaw) < 0.5 ? 0 : Math.round(projectedRaw * 100) / 100
  const paceDaysLeft = avgDaily > 0 ? remaining / avgDaily : Infinity
  const depletionDate =
    remaining > 0 && Number.isFinite(paceDaysLeft) ? addDays(today, Math.ceil(paceDaysLeft)) : null
  const usage = totalFunds > 0 ? clamp((spent + saved) / totalFunds, 0, 1) : 0
  const dailySpend = dailySpendMap(expenses)
  const todaySpent = dailySpend.get(today) || 0
  const todayLeft = Math.max(0, Math.round((safePerDay - todaySpent) * 100) / 100)
  const todaySaved = savingEntries
    .filter((tx) => tx.date === today)
    .reduce((sum, tx) => sum + tx.amount, 0)
  const savingsDays = new Set(savingEntries.map((tx) => tx.date)).size

  const categoryMap = new Map()
  expenses.forEach((tx) => {
    const key = getCategory(tx.category).id
    categoryMap.set(key, (categoryMap.get(key) || 0) + tx.amount)
  })
  const categoryTotals = [...categoryMap.entries()]
    .map(([id, amount]) => {
      const category = getCategory(id)
      return {
        id,
        label: category.label,
        color: category.color,
        icon: category.icon,
        amount,
        share: spent > 0 ? amount / spent : 0,
      }
    })
    .sort((a, b) => b.amount - a.amount)

  const health = buildHealth({
    spent,
    plannedToDate,
    safePerDay,
    plannedPerDay,
    remaining,
    totalFunds,
    dayNumber,
    dailySpend,
    daysLeft,
    saved,
  })

  const insights = []
  if (remaining <= 0) {
    insights.push({
      id: 'empty',
      tone: 'bad',
      title: 'Balance exhausted',
      message: `You have spent ${formatCurrency(spent)} of ${formatCurrency(totalFunds)}. Add funds from Settings to keep tracking.`,
    })
  } else if (spent === 0) {
    insights.push({
      id: 'fresh',
      tone: 'info',
      title: 'Your full balance is intact',
      message: `${formatCurrency(remaining)} is available. Log your first expense and every number on this page updates instantly.`,
    })
  }

  if (daysLeft <= 3 && remaining > 0) {
    insights.push({
      id: 'final-stretch',
      tone: 'warn',
      title: `${daysLeft} day${daysLeft === 1 ? '' : 's'} left in this runway`,
      message: `${formatCurrency(remaining)} remains — about ${formatCurrency(safePerDay)} per day until the end.`,
    })
  }

  if (burnRatio > 1.15 && spent > 0) {
    insights.push({
      id: 'over-pace',
      tone: 'warn',
      title: `${Math.round((burnRatio - 1) * 100)}% ahead of your plan`,
      message: `You have spent ${formatCurrency(spent)} against a ${formatCurrency(plannedToDate)} plan for day ${dayNumber}. Slow the pace to keep the runway level.`,
    })
  } else if (burnRatio > 0 && burnRatio <= 0.75 && plannedToDate > 0) {
    insights.push({
      id: 'under-pace',
      tone: 'good',
      title: 'Running under budget',
      message: `${formatCurrency(plannedToDate - spent)} below plan for today. That surplus is already part of your ${formatCurrency(remaining)} balance.`,
    })
  }

  if (projectedEnd < 0 && remaining > 0) {
    insights.push({
      id: 'projected-broke',
      tone: 'bad',
      title: 'On track to run out early',
      message: `Your recent ${formatCurrency(avgDaily)}/day pace finishes about ${formatCurrency(Math.abs(projectedEnd))} short. Free up ${formatCurrency(Math.abs(projectedEnd) / Math.max(1, daysLeft))}/day to land level.`,
    })
  }

  if (avgDaily > safePerDay * 1.2 && spent > 0 && daysLeft > 2) {
    insights.push({
      id: 'pace-high',
      tone: 'warn',
      title: 'Daily pace is above your allowance',
      message: `You average ${formatCurrency(avgDaily)}/day but only ${formatCurrency(safePerDay)}/day is sustainable for the remaining ${daysLeft} days.`,
    })
  }

  if (categoryTotals.length > 0 && categoryTotals[0].share >= 0.35) {
    const top = categoryTotals[0]
    insights.push({
      id: 'top-category',
      tone: 'info',
      title: `${top.label} leads your spending`,
      message: `${formatCurrency(top.amount)} — ${Math.round(top.share * 100)}% of everything spent. Trimming it by 20% frees ${formatCurrency(top.amount * 0.2)}.`,
    })
  }

  return {
    totalFunds,
    balance: safeState.balance,
    fundsAdded,
    spent,
    saved,
    savingsEntries: sortTransactions(savingEntries),
    savingsCount: savingEntries.length,
    savingsDays,
    todaySaved,
    remaining,
    expectedDailySpend,
    runwayDays,
    startDate,
    dayNumber,
    daysLeft,
    elapsed,
    plannedPerDay,
    plannedToDate,
    safePerDay,
    avgDaily,
    burnRatio,
    burnVariance,
    projectedEnd,
    paceDaysLeft,
    depletionDate,
    usage,
    todaySpent,
    todayLeft,
    dailySpend,
    categoryTotals,
    expenseCount: expenses.length,
    incomeCount: incomes.length,
    health,
    insights: insights.slice(0, 4),
    isExhausted: remaining <= 0,
  }
}

export function buildSeries(state, today = todayISO()) {
  const financials = calculateFinancials(state, today)
  const rows = []
  let cumulative = 0

  for (let day = 1; day <= financials.runwayDays; day += 1) {
    const date = addDays(financials.startDate, day - 1)
    const isActual = day <= financials.dayNumber
    if (isActual) cumulative += financials.dailySpend.get(date) || 0

    rows.push({
      day,
      date,
      label: `D${day}`,
      shortLabel: formatDateTick(date),
      actual: isActual ? Math.round(cumulative) : null,
      projected:
        day === financials.dayNumber
          ? Math.round(cumulative)
          : day > financials.dayNumber
            ? Math.round(cumulative + financials.avgDaily * (day - financials.dayNumber))
            : null,
      plan: Math.round(financials.plannedPerDay * day),
    })
  }

  return rows
}

function formatDateTick(iso) {
  return parseISODate(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export function buildDailyBars(state, days = 14, today = todayISO()) {
  const safeState = normalizeState(state)
  const expenses = safeState.transactions.filter((tx) => tx.type === 'expense')
  const map = dailySpendMap(expenses)
  const financials = calculateFinancials(safeState, today)
  const rows = []

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = addDays(today, -offset)
    rows.push({
      date,
      label: offset === 0 ? 'Today' : weekdayShort(date),
      spend: Math.round(map.get(date) || 0),
      plan: Math.round(financials.plannedPerDay),
    })
  }

  return rows
}

export function simulatePurchase(state, amount, today = todayISO()) {
  const value = Math.abs(toNumber(amount))
  const base = calculateFinancials(state, today)
  if (!value) return null

  const simulatedState = {
    ...normalizeState(state),
    transactions: [
      ...normalizeState(state).transactions,
      {
        id: 'simulation',
        title: 'Simulated purchase',
        amount: value,
        category: 'other',
        type: 'expense',
        date: today,
        note: '',
        createdAt: new Date().toISOString(),
      },
    ],
  }

  const after = calculateFinancials(simulatedState, today)
  const dropPerDay = base.safePerDay - after.safePerDay

  let verdict
  if (after.remaining < 0) {
    verdict = {
      tone: 'bad',
      label: 'Not affordable',
      headline: 'This creates a shortfall',
      message: `You would be ${formatCurrency(Math.abs(after.remaining))} short with ${after.daysLeft} day${after.daysLeft === 1 ? '' : 's'} still to cover. Lower the amount or add funds first.`,
    }
  } else if (after.safePerDay < base.plannedPerDay * 0.5 || after.projectedEnd < 0) {
    verdict = {
      tone: 'risky',
      label: 'Risky',
      headline: 'This squeezes your runway',
      message: `After buying this, only ${formatCurrency(after.safePerDay)}/day is left for ${after.daysLeft} days and any extra cost would tip you over.`,
    }
  } else if (after.safePerDay < base.safePerDay * 0.85) {
    verdict = {
      tone: 'tight',
      label: 'Tight but doable',
      headline: 'You can cover it, with discipline',
      message: `Your safe daily spend drops from ${formatCurrency(base.safePerDay)} to ${formatCurrency(after.safePerDay)} — cut about ${formatCurrency(Math.max(0, dropPerDay))}/day elsewhere.`,
    }
  } else {
    verdict = {
      tone: 'good',
      label: 'Affordable',
      headline: 'Comfortably inside your balance',
      message: `This leaves ${formatCurrency(after.remaining)} in hand and ${formatCurrency(after.safePerDay)}/day for the remaining ${after.daysLeft} day${after.daysLeft === 1 ? '' : 's'}.`,
    }
  }

  return {
    amount: value,
    verdict,
    before: {
      remaining: base.remaining,
      safePerDay: base.safePerDay,
      projectedEnd: base.projectedEnd,
      health: base.health.score,
      daysCovered: base.avgDaily > 0 ? base.remaining / base.avgDaily : null,
    },
    after: {
      remaining: after.remaining,
      safePerDay: after.safePerDay,
      projectedEnd: after.projectedEnd,
      health: after.health.score,
      daysCovered: after.avgDaily > 0 ? after.remaining / after.avgDaily : null,
    },
    delta: {
      remaining: after.remaining - base.remaining,
      safePerDay: after.safePerDay - base.safePerDay,
      projectedEnd: after.projectedEnd - base.projectedEnd,
      health: after.health.score - base.health.score,
    },
  }
}

export function sortTransactions(transactions) {
  return [...transactions].sort((a, b) => {
    if (a.date === b.date) return String(b.createdAt).localeCompare(String(a.createdAt))
    return a.date < b.date ? 1 : -1
  })
}
