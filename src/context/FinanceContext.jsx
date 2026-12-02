import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FinanceContext } from './financeContextDef.js'
import {
  STORAGE_KEY,
  calculateFinancials,
  createEmptyState,
  normalizeState,
} from '../utils/finance.js'
import { formatCurrency, todayISO, uid } from '../utils/format.js'

const THEME_KEY = 'runway_theme'
const BACKUP_KEY = 'runway_backup_at'

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createEmptyState()
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return createEmptyState()
    return normalizeState(parsed)
  } catch {
    return createEmptyState()
  }
}

function loadTheme() {
  try {
    const stored = localStorage.getItem(THEME_KEY)
    return stored === 'light' || stored === 'dark' ? stored : 'dark'
  } catch {
    return 'dark'
  }
}

export function FinanceProvider({ children }) {
  const [state, setState] = useState(loadState)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [theme, setTheme] = useState(loadTheme)
  const [toasts, setToasts] = useState([])
  const [savedAt, setSavedAt] = useState(null)
  const savedAtRef = useRef(null)
  const savedAtTimer = useRef(null)
  const [lastBackupAt, setLastBackupAt] = useState(() => {
    try {
      return localStorage.getItem(BACKUP_KEY)
    } catch {
      return null
    }
  })

  const notify = useCallback((message, tone = 'info') => {
    const id = uid('toast')
    setToasts((current) => [...current.slice(-2), { id, message, tone }])
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id))
    }, 3400)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      /* storage can be unavailable in private mode */
    }
  }, [theme])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      savedAtRef.current = new Date().toISOString()
    } catch {
      /* ignore quota errors */
      return
    }
    // The timestamp is only shown in Settings. Updating it at most every couple of
    // seconds avoids a second full render after every single change.
    if (savedAtTimer.current) return
    savedAtTimer.current = window.setTimeout(() => {
      savedAtTimer.current = null
      setSavedAt(savedAtRef.current)
    }, 2000)
  }, [state])

  useEffect(
    () => () => {
      if (savedAtTimer.current) window.clearTimeout(savedAtTimer.current)
    },
    []
  )

  const financials = useMemo(() => calculateFinancials(state), [state])

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }, [])

  const startRunway = useCallback(({ amount, days, startDate }) => {
    const balance = Math.max(0, Math.round(Number(amount) || 0))
    const runwayDays = Math.min(365, Math.max(1, Math.round(Number(days) || 30)))
    setState({
      ...createEmptyState(),
      initialized: true,
      balance,
      runwayDays,
      startDate: startDate || todayISO(),
      transactions: [],
      createdAt: new Date().toISOString(),
    })
    setActiveTab('dashboard')
    notify('Runway started. Log your first expense when you spend.', 'good')
  }, [notify])

  const addTransaction = useCallback(
    (payload) => {
      const amount = Math.abs(Number(payload.amount) || 0)
      if (!amount) {
        notify('Enter an amount greater than zero', 'bad')
        return null
      }
      const transaction = {
        id: uid('tx'),
        title: (payload.title || '').trim().slice(0, 80) || 'Expense',
        amount: Math.round(amount * 100) / 100,
        category: payload.category || 'other',
        type: payload.type === 'income' ? 'income' : 'expense',
        date: payload.date || todayISO(),
        note: (payload.note || '').trim().slice(0, 160),
        createdAt: new Date().toISOString(),
      }
      setState((current) => ({ ...current, transactions: [transaction, ...current.transactions] }))
      notify(
        payload.type === 'income'
          ? `Added ₹${transaction.amount.toLocaleString('en-IN')} to your balance`
          : `Logged ₹${transaction.amount.toLocaleString('en-IN')} · ${transaction.title}`,
        payload.type === 'income' ? 'good' : 'info'
      )
      return transaction
    },
    [notify]
  )

  const updateTransaction = useCallback(
    (id, patch) => {
      setState((current) => ({
        ...current,
        transactions: current.transactions.map((tx) =>
          tx.id === id
            ? {
                ...tx,
                ...patch,
                amount: patch.amount !== undefined ? Math.abs(Number(patch.amount) || 0) : tx.amount,
                title: patch.title !== undefined ? String(patch.title).trim().slice(0, 80) : tx.title,
              }
            : tx
        ),
      }))
      notify('Entry updated', 'info')
    },
    [notify]
  )

  const deleteTransaction = useCallback(
    (id) => {
      setState((current) => ({
        ...current,
        transactions: current.transactions.filter((tx) => tx.id !== id),
      }))
      notify('Entry removed', 'info')
    },
    [notify]
  )

  const addFunds = useCallback(
    (amount, note) => {
      const value = Math.abs(Number(amount) || 0)
      if (!value) {
        notify('Enter an amount greater than zero', 'bad')
        return false
      }
      const transaction = {
        id: uid('tx'),
        title: (note || '').trim().slice(0, 80) || 'Funds added',
        amount: Math.round(value * 100) / 100,
        category: 'other',
        type: 'income',
        date: todayISO(),
        note: 'Added to balance',
        createdAt: new Date().toISOString(),
      }
      setState((current) => ({ ...current, transactions: [transaction, ...current.transactions] }))
      notify(`₹${value.toLocaleString('en-IN')} added to your balance`, 'good')
      return true
    },
    [notify]
  )

  const addSaving = useCallback(
    (amount, note) => {
      const value = Math.abs(Number(amount) || 0)
      if (!value) {
        notify('Enter an amount greater than zero', 'bad')
        return false
      }
      if (value > financials.remaining) {
        notify(`You only have ${formatCurrency(financials.remaining)} spendable right now`, 'bad')
        return false
      }
      const saving = {
        id: uid('sv'),
        title: (note || '').trim().slice(0, 80) || 'Saved today',
        amount: Math.round(value * 100) / 100,
        category: 'other',
        type: 'saving',
        date: todayISO(),
        note: 'Moved out of your spendable balance',
        createdAt: new Date().toISOString(),
      }
      setState((current) => ({ ...current, transactions: [saving, ...current.transactions] }))
      notify(`${formatCurrency(saving.amount)} moved to savings`, 'good')
      return true
    },
    [financials.remaining, notify]
  )

  const updateBalance = useCallback(
    (amount, note) => {
      const next = Math.max(0, Math.round(Number(amount) || 0))
      const current = financials.remaining
      const delta = Math.round(next - current)
      if (Math.abs(delta) < 1) {
        notify('Balance is already up to date', 'info')
        return false
      }
      const adjustment = {
        id: uid('adj'),
        title: (note || '').trim().slice(0, 80) || 'Balance update',
        amount: Math.abs(delta),
        category: 'other',
        type: delta > 0 ? 'income' : 'expense',
        date: todayISO(),
        note: 'Balance adjustment',
        createdAt: new Date().toISOString(),
      }
      setState((currentState) => ({
        ...currentState,
        transactions: [adjustment, ...currentState.transactions],
      }))
      notify(`Balance updated to ${formatCurrency(next)}`, 'good')
      return true
    },
    [financials.remaining, notify]
  )

  const updateSettings = useCallback(
    ({ runwayDays, startDate, balance }) => {
      setState((current) => ({
        ...current,
        runwayDays:
          runwayDays !== undefined
            ? Math.min(365, Math.max(1, Math.round(Number(runwayDays) || 30)))
            : current.runwayDays,
        startDate: startDate || current.startDate,
        balance: balance !== undefined ? Math.max(0, Number(balance) || 0) : current.balance,
      }))
      notify('Settings saved', 'good')
    },
    [notify]
  )

  const resetAll = useCallback(() => {
    setState(createEmptyState())
    setActiveTab('dashboard')
    notify('Everything cleared. Add a balance to start again.', 'info')
  }, [notify])

  const exportData = useCallback(() => {
    try {
      const blob = new Blob([JSON.stringify({ app: 'runway-cash', exportedAt: new Date().toISOString(), state }, null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `runway-backup-${todayISO()}.json`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      const stamp = new Date().toISOString()
      try {
        localStorage.setItem(BACKUP_KEY, stamp)
      } catch {
        /* storage can be unavailable in private mode */
      }
      setLastBackupAt(stamp)
      notify('Backup downloaded', 'good')
    } catch {
      notify('Could not create the backup file', 'bad')
    }
  }, [notify, state])

  const importData = useCallback(
    (raw) => {
      try {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
        const candidate = parsed && parsed.state ? parsed.state : parsed
        if (!candidate || typeof candidate !== 'object' || !Array.isArray(candidate.transactions)) {
          notify('That file is not a Runway Cash backup', 'bad')
          return false
        }
        const next = normalizeState({ ...candidate, initialized: true })
        setState(next)
        notify('Backup restored', 'good')
        return true
      } catch {
        notify('Could not read that backup file', 'bad')
        return false
      }
    },
    [notify]
  )

  const value = useMemo(
    () => ({
      state,
      financials,
      theme,
      toggleTheme,
      savedAt,
      lastBackupAt,
      toasts,
      notify,
      activeTab,
      setActiveTab,
      startRunway,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addFunds,
      addSaving,
      updateBalance,
      updateSettings,
      resetAll,
      exportData,
      importData,
    }),
    [
      state,
      financials,
      theme,
      toggleTheme,
      savedAt,
      lastBackupAt,
      toasts,
      notify,
      activeTab,
      startRunway,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addFunds,
      addSaving,
      updateBalance,
      updateSettings,
      resetAll,
      exportData,
      importData,
    ]
  )

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}
