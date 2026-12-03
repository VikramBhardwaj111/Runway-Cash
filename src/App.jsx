import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { FinanceProvider } from './context/FinanceContext.jsx'
import { useFinance } from './context/useFinance.js'
import Onboarding from './pages/Onboarding.jsx'
import GlobalNav from './components/layout/GlobalNav.jsx'
import LocalNav from './components/layout/LocalNav.jsx'
import Dashboard from './pages/Dashboard.jsx'
import TransactionModal from './components/finance/TransactionModal.jsx'
import BalanceModal from './components/finance/BalanceModal.jsx'
import ConfirmDialog from './components/ui/ConfirmDialog.jsx'
import Toast from './components/ui/Toast.jsx'
import Tour, { TOUR_KEY } from './components/tour/Tour.jsx'
import Footer from './components/layout/Footer.jsx'
import GetApp from './components/ui/GetApp.jsx'
import Intro from './components/layout/Intro.jsx'
import { formatCurrency } from './utils/format.js'
import { PAGE_LOADERS } from './pages/loadPage.js'

// Only the dashboard is needed for the first paint. The other rooms are fetched
// in the background as soon as the browser is idle, so switching to them is instant.
const Expenses = lazy(PAGE_LOADERS.expenses)
const Analytics = lazy(PAGE_LOADERS.analytics)
const Savings = lazy(PAGE_LOADERS.savings)
const Simulator = lazy(PAGE_LOADERS.simulator)
const Settings = lazy(PAGE_LOADERS.settings)

function Shell() {
  const { state, activeTab, setActiveTab, deleteTransaction } = useFinance()
  const [txModal, setTxModal] = useState({ open: false, transaction: null })
  const [balanceOpen, setBalanceOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [tourOpen, setTourOpen] = useState(false)
  const [tourDone, setTourDone] = useState(true)

  const openAdd = useCallback(() => setTxModal({ open: true, transaction: null }), [])
  const openEdit = useCallback((transaction) => setTxModal({ open: true, transaction }), [])
  const closeTx = useCallback(() => setTxModal({ open: false, transaction: null }), [])
  const openSimulator = useCallback(() => setActiveTab('simulator'), [setActiveTab])
  const openBalance = useCallback(() => setBalanceOpen(true), [])

  useEffect(() => {
    const handleKey = (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
      const element = document.activeElement
      const tag = element && element.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (element && element.isContentEditable)) {
        return
      }
      if (event.key === 'n' || event.key === 'N') {
        event.preventDefault()
        openAdd()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [openAdd])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [activeTab, state.initialized])

  // Warm the other screens while the browser is idle: no work competes with the first paint.
  useEffect(() => {
    const warm = () => {
      Object.values(PAGE_LOADERS).forEach((load) => load())
    }
    let idleId
    let timerId
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(warm, { timeout: 2000 })
    } else {
      timerId = window.setTimeout(warm, 1200)
    }
    return () => {
      if (idleId) window.cancelIdleCallback(idleId)
      if (timerId) window.clearTimeout(timerId)
    }
  }, [])

  // the tour is offered, never forced: the dashboard keeps a prompt until it has been seen
  useEffect(() => {
    if (!state.initialized) return
    try {
      setTourDone(localStorage.getItem(TOUR_KEY) === 'done')
    } catch {
      setTourDone(true)
    }
  }, [state.initialized])

  // slide each block in as it reaches the viewport
  useLayoutEffect(() => {
    if (!state.initialized) return undefined
    const targets = Array.from(
      document.querySelectorAll('main .page-head, main .card, main .save-hero')
    )
    if (targets.length === 0) return undefined

    const pending = []
    targets.forEach((element, index) => {
      const top = element.getBoundingClientRect().top
      if (top < window.innerHeight) {
        element.classList.add('slide-in')
        element.style.setProperty('--reveal-delay', `${Math.min(index, 4) * 70}ms`)
      } else {
        element.classList.add('reveal')
        pending.push(element)
      }
    })

    if (pending.length === 0) return undefined

    const revealInView = () => {
      const height = window.innerHeight
      for (let index = pending.length - 1; index >= 0; index -= 1) {
        const element = pending[index]
        const rect = element.getBoundingClientRect()
        if (rect.top < height * 0.95 && rect.bottom > 0) {
          element.classList.add('is-revealed')
          pending.splice(index, 1)
        }
      }
    }

    window.addEventListener('scroll', revealInView, { passive: true })
    window.addEventListener('resize', revealInView)
    const timers = [200, 800, 1600].map((delay) => window.setTimeout(revealInView, delay))

    return () => {
      window.removeEventListener('scroll', revealInView)
      window.removeEventListener('resize', revealInView)
      timers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [activeTab, state.initialized])

  if (!state.initialized) {
    return (
      <>
        <Onboarding />
        <Toast />
      </>
    )
  }

  const screens = {
    dashboard: (
      <Dashboard
        onAddExpense={openAdd}
        onOpenSimulator={openSimulator}
        onUpdateBalance={openBalance}
        onStartTour={() => setTourOpen(true)}
        showTour={!tourDone}
      />
    ),
    expenses: <Expenses onAddExpense={openAdd} onEdit={openEdit} onDelete={setDeleteTarget} />,
    analytics: <Analytics />,
    savings: <Savings onDelete={setDeleteTarget} />,
    simulator: <Simulator />,
    settings: <Settings onUpdateBalance={openBalance} onStartTour={() => setTourOpen(true)} />,
  }

  return (
    <div className="app">
      <GlobalNav onUpdateBalance={openBalance} />
      <LocalNav onAddExpense={openAdd} />

      <main className="content" id="main-content">
        <div key={activeTab} className="page-swap">
          <Suspense fallback={null}>{screens[activeTab] || screens.dashboard}</Suspense>
        </div>
      </main>

      <Footer />

      <GetApp />

      <TransactionModal
        open={txModal.open}
        transaction={txModal.transaction}
        onClose={closeTx}
        onRequestDelete={setDeleteTarget}
      />

      <BalanceModal open={balanceOpen} onClose={() => setBalanceOpen(false)} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this entry?"
        message={
          deleteTarget
            ? `"${deleteTarget.title}" (${formatCurrency(deleteTarget.amount)}) will be removed and your balance recalculated.`
            : ''
        }
        confirmLabel="Delete entry"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteTransaction(deleteTarget.id)
          setDeleteTarget(null)
        }}
      />

      <Toast />

      <Tour
        open={tourOpen}
        onClose={() => {
          setTourOpen(false)
          setTourDone(true)
        }}
      />
    </div>
  )
}

export default function App() {
  return (
    <>
      <Intro />
      <FinanceProvider>
        <Shell />
      </FinanceProvider>
    </>
  )
}
