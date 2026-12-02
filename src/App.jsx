import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { FinanceProvider } from './context/FinanceContext'
import { useFinance } from './context/useFinance'
import Onboarding from './components/Onboarding'
import GlobalNav from './components/GlobalNav'
import LocalNav from './components/LocalNav'
import Dashboard from './components/Dashboard'
import Expenses from './components/Expenses'
import Analytics from './components/Analytics'
import Savings from './components/Savings'
import Simulator from './components/Simulator'
import Settings from './components/Settings'
import TransactionModal from './components/TransactionModal'
import BalanceModal from './components/BalanceModal'
import ConfirmDialog from './components/ConfirmDialog'
import Toast from './components/Toast'
import Tour, { TOUR_KEY } from './components/Tour'
import Footer from './components/Footer'
import Intro from './components/Intro'
import { formatCurrency } from './utils/format'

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
          {screens[activeTab] || screens.dashboard}
        </div>
      </main>

      <Footer />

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
