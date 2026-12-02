import { useCallback, useEffect, useRef } from 'react'
import { Plus } from 'lucide-react'
import { NAV_ITEMS } from '../../data/navigation.js'
import { useFinance } from '../../context/useFinance.js'
import { prefetchPage } from '../../pages/loadPage.js'

export default function LocalNav({ onAddExpense }) {
  const { activeTab, setActiveTab } = useFinance()
  const linksRef = useRef(null)

  const scrollActiveIntoView = useCallback(() => {
    const strip = linksRef.current
    if (!strip) return
    const current = strip.querySelector('.localnav-item.is-active')
    if (!current) return
    if (strip.scrollWidth <= strip.clientWidth + 1) return

    const stripBox = strip.getBoundingClientRect()
    const currentBox = current.getBoundingClientRect()
    const centred = strip.scrollLeft + (currentBox.left - stripBox.left) - (stripBox.width - currentBox.width) / 2
    strip.scrollTo({ left: Math.max(0, centred), behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollActiveIntoView()
  }, [activeTab, scrollActiveIntoView])

  useEffect(() => {
    window.addEventListener('resize', scrollActiveIntoView)
    return () => window.removeEventListener('resize', scrollActiveIntoView)
  }, [scrollActiveIntoView])

  return (
    <nav className="localnav" aria-label="Sections">
      <div className="localnav-inner">
        <span className="localnav-start" aria-hidden="true" />

        <div className="localnav-links" ref={linksRef}>
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={`localnav-item ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActiveTab(item.id)}
                onPointerEnter={() => prefetchPage(item.id)}
                onPointerDown={() => prefetchPage(item.id)}
                onFocus={() => prefetchPage(item.id)}
              >
                {item.label}
              </button>
            )
          })}
        </div>

        <div className="localnav-actions">
          <button type="button" className="btn btn-primary btn-sm localnav-add" onClick={onAddExpense}>
            <Plus size={14} />
            <span>Add expense</span>
          </button>
        </div>
      </div>
    </nav>
  )
}
