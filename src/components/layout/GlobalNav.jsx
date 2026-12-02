import { Moon, Sun } from 'lucide-react'
import Logo from '../ui/Logo.jsx'
import { useFinance } from '../../context/useFinance.js'
import { formatCurrency } from '../../utils/format.js'

export default function GlobalNav({ onUpdateBalance }) {
  const { setActiveTab, financials, theme, toggleTheme } = useFinance()

  return (
    <header className="globalnav">
      <div className="globalnav-inner">
        <button
          type="button"
          className="gnav-brand"
          aria-label="Runway Cash — go to overview"
          onClick={() => setActiveTab('dashboard')}
        >
          <Logo size={28} />
          <span className="gnav-brand-text">
            <span className="gnav-brand-name">Runway Cash</span>
            <span className="gnav-brand-tag">Personal runway</span>
          </span>
        </button>

        <div className="gnav-actions">
          <button
            type="button"
            className="balance-pill"
            onClick={onUpdateBalance}
            title="Update your balance"
          >
            <span className="balance-pill-label">Balance</span>
            <strong className={`balance-pill-value ${financials.remaining < 0 ? 'is-negative' : ''}`}>
              {formatCurrency(financials.remaining)}
            </strong>
            <span className="balance-pill-edit">Update</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label="Toggle colour theme"
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>
      </div>
    </header>
  )
}
