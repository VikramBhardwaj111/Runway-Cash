import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, X } from 'lucide-react'
import { useFinance } from '../../context/useFinance.js'

export const TOUR_KEY = 'runway_tour_v1'

const STEPS = [
  {
    title: 'Welcome to Runway Cash',
    body: 'A quiet ledger for the money you actually have. Set a balance once, log what you spend, and always know how many days are left. Nothing leaves this browser.',
  },
  {
    title: 'Your live balance',
    body: 'This pill is the money you can still spend. Tap it any time to correct the balance — the difference is saved as one entry, so your history stays honest.',
    target: '.balance-pill',
  },
  {
    title: 'Six rooms, one runway',
    body: 'Overview is your daily cockpit. Expenses is the ledger. Analytics shows where the money goes. Savings keeps what you don’t spend. Can I afford it? tests a purchase. Settings holds the controls.',
    target: '.localnav-links',
  },
  {
    title: 'Log a spend in seconds',
    body: 'Add expense takes an amount, a title and a category. Press N anywhere to open it. Every entry lowers the balance and updates the charts instantly.',
    target: '.localnav-add',
  },
  {
    tab: 'savings',
    title: 'Build a buffer for lean days',
    body: 'Move today’s leftover into Savings. It leaves your spendable balance but stays yours — a buffer for the days that cost more than planned.',
    target: '.save-hero',
  },
  {
    tab: 'simulator',
    title: 'Check before you buy',
    body: 'Type a price and see what it does to your runway before you commit. It shows the days the purchase costs and whether your pace still holds.',
    target: '.page-head',
  },
  {
    tab: 'settings',
    title: 'Backups, theme, fresh start',
    body: 'Export a JSON backup, restore one, switch between day and night, or reset everything. Your data never leaves this browser unless you export it.',
    target: '.page-head',
  },
  {
    title: 'That’s the whole app',
    body: 'Open Settings and choose “Replay the tour” whenever you want this walkthrough again. Now go log your first expense.',
  },
]

export default function Tour({ open, onClose }) {
  const { setActiveTab } = useFinance()
  const [index, setIndex] = useState(0)
  const [box, setBox] = useState(null)
  const cardRef = useRef(null)
  const step = STEPS[index]

  const finish = useCallback(
    (completed = false) => {
      try {
        localStorage.setItem(TOUR_KEY, 'done')
      } catch {
        /* storage can be unavailable in private mode */
      }
      if (completed) setActiveTab('dashboard')
      setIndex(0)
      setBox(null)
      onClose()
    },
    [onClose, setActiveTab]
  )

  useEffect(() => {
    if (!open) return
    setIndex(0)
  }, [open])

  useEffect(() => {
    if (!open) return
    if (step.tab) setActiveTab(step.tab)
  }, [open, index, step.tab, setActiveTab])

  useEffect(() => {
    if (!open) return undefined

    const measure = () => {
      const target = step.target ? document.querySelector(step.target) : null
      const card = cardRef.current
      const width = card ? card.offsetWidth : 336
      const height = card ? card.offsetHeight : 210
      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight
      const narrow = viewportWidth < 640

      let ring = null
      if (target) {
        const rect = target.getBoundingClientRect()
        ring = {
          left: rect.left - 7,
          top: rect.top - 7,
          width: rect.width + 14,
          height: rect.height + 14,
        }
      }

      if (narrow || !ring) {
        setBox({
          ring: ring && !narrow ? ring : null,
          mode: narrow ? 'docked' : 'center',
          card: narrow
            ? { left: 14, right: 14, bottom: 'max(14px, env(safe-area-inset-bottom))' }
            : {
                left: Math.max(16, (viewportWidth - width) / 2),
                top: Math.max(16, (viewportHeight - height) / 2),
              },
        })
        return
      }

      const left = Math.max(
        16,
        Math.min(ring.left + ring.width / 2 - width / 2, viewportWidth - width - 16)
      )
      let top = Math.max(ring.top + ring.height + 16, 132)
      if (top + height > viewportHeight - 16) {
        top = Math.max(16, ring.top - height - 16)
      }

      setBox({ ring, mode: 'anchored', card: { left, top } })
    }

    const timer = window.setInterval(measure, 180)
    const frame = window.requestAnimationFrame(measure)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)

    return () => {
      window.clearInterval(timer)
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
    }
  }, [open, index, step.target])

  useEffect(() => {
    if (!open) return undefined
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        finish(false)
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        setIndex((current) => (current === STEPS.length - 1 ? current : current + 1))
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        setIndex((current) => Math.max(0, current - 1))
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, finish])

  if (!open) return null

  const last = index === STEPS.length - 1

  return (
    <div
      className={`tour ${box?.ring ? 'has-ring' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Runway Cash tour"
    >
      <div className="tour-scrim" onClick={() => finish(false)} />

      {box?.ring ? <div className="tour-ring" style={box.ring} aria-hidden="true" /> : null}

      <section
        ref={cardRef}
        className={`tour-card is-${box?.mode || 'center'}`}
        style={box?.card}
      >
        <div className="tour-top">
          <span className="tour-count">
            {index + 1} <i>/</i> {STEPS.length}
          </span>
          <button
            type="button"
            className="tour-close"
            onClick={() => finish(false)}
            aria-label="Close the tour"
          >
            <X size={14} />
          </button>
        </div>

        <h3 className="tour-title">{step.title}</h3>
        <p className="tour-body">{step.body}</p>

        <div className="tour-foot">
          <div className="tour-dots" aria-hidden="true">
            {STEPS.map((item, dotIndex) => (
              <span key={item.title} className={dotIndex === index ? 'is-on' : ''} />
            ))}
          </div>

          <div className="tour-buttons">
            {index > 0 ? (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setIndex(index - 1)}>
                Back
              </button>
            ) : null}
            <button
              type="button"
              className="btn btn-primary btn-sm tour-next"
              onClick={() => (last ? finish(true) : setIndex(index + 1))}
            >
              {last ? 'Start using it' : 'Next'}
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
