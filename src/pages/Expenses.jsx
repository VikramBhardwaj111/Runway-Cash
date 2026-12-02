import { useMemo, useState } from 'react'
import { Inbox, Plus, Search } from 'lucide-react'
import { CATEGORIES, getCategory } from '../data/constants.js'
import { useFinance } from '../context/useFinance.js'
import { sortTransactions } from '../utils/finance.js'
import { formatCurrency } from '../utils/format.js'
import TransactionRow from '../components/finance/TransactionRow.jsx'

export default function Expenses({ onAddExpense, onEdit, onDelete }) {
  const { state, financials } = useFinance()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [type, setType] = useState('all')
  const [sort, setSort] = useState('newest')

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const list = state.transactions.filter((tx) => {
      if (tx.type === 'saving') return false
      if (type !== 'all' && tx.type !== type) return false
      if (category !== 'all' && tx.category !== category) return false
      if (!needle) return true
      const categoryLabel = getCategory(tx.category).label
      return `${tx.title} ${tx.note} ${categoryLabel}`.toLowerCase().includes(needle)
    })

    const sorted = sortTransactions(list)
    if (sort === 'largest') return [...sorted].sort((a, b) => b.amount - a.amount)
    if (sort === 'smallest') return [...sorted].sort((a, b) => a.amount - b.amount)
    return sorted
  }, [state.transactions, query, category, type, sort])

  const totals = useMemo(() => {
    let spent = 0
    let added = 0
    filtered.forEach((tx) => {
      if (tx.type === 'income') added += tx.amount
      else spent += tx.amount
    })
    return { spent, added }
  }, [filtered])

  const hasFilters = query.trim() !== '' || category !== 'all' || type !== 'all'
  const clearFilters = () => {
    setQuery('')
    setCategory('all')
    setType('all')
  }

  return (
    <div className="page">
      <header className="page-head">
        <p className="page-kicker">Expenses</p>
        <h2 className="page-heading">Every rupee, one ledger.</h2>
        <p className="page-lead">
          Search, filter and edit anything you log. Balances, totals and charts update instantly.
        </p>
      </header>

      <section className="card">
        <div className="card-head">
          <div>
            <h3>Find anything</h3>
            <p>Search, filter and edit every entry in this runway</p>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={onAddExpense}>
            <Plus size={14} />
            Add expense
          </button>
        </div>

        <div className="toolbar">
          <div className="field">
            <label className="label" htmlFor="expense-search">
              Search
            </label>
            <div className="search-wrap">
              <Search size={15} />
              <input
                id="expense-search"
                className="input"
                type="search"
                placeholder="Merchant, note or category"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label className="label" htmlFor="expense-category">
              Category
            </label>
            <select
              id="expense-category"
              className="select"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="all">All categories</option>
              {CATEGORIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label className="label" htmlFor="expense-type">
              Type
            </label>
            <select
              id="expense-type"
              className="select"
              value={type}
              onChange={(event) => setType(event.target.value)}
            >
              <option value="all">Everything</option>
              <option value="expense">Expenses only</option>
              <option value="income">Funds added</option>
            </select>
          </div>
        </div>

        <div className="list-summary">
          <span className="pill-stat">
            Showing <strong>{filtered.length}</strong>
          </span>
          <span className="pill-stat">
            Spent <strong>{formatCurrency(totals.spent)}</strong>
          </span>
          <span className="pill-stat">
            Added <strong>{formatCurrency(totals.added)}</strong>
          </span>
          <span className="pill-stat">
            Balance <strong>{formatCurrency(financials.remaining)}</strong>
          </span>
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <div>
            <h3>
              {filtered.length > 0
                ? `${filtered.length} entr${filtered.length === 1 ? 'y' : 'ies'}`
                : 'Ledger'}
            </h3>
            <p>
              {financials.expenseCount} expense{financials.expenseCount === 1 ? '' : 's'} logged ·{' '}
              {formatCurrency(financials.spent)} total
            </p>
          </div>
          <div className="segmented">
            <button
              type="button"
              className={sort === 'newest' ? 'is-active' : ''}
              onClick={() => setSort('newest')}
            >
              Newest
            </button>
            <button
              type="button"
              className={sort === 'largest' ? 'is-active' : ''}
              onClick={() => setSort('largest')}
            >
              Largest
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">
              <Inbox size={20} />
            </div>
            <p className="empty-title">
              {state.transactions.length === 0 ? 'Nothing logged yet' : 'No entries match those filters'}
            </p>
            <p className="empty-text">
              {state.transactions.length === 0
                ? 'Add your first expense and it appears here instantly with its category, date and amount.'
                : 'Try a different search term or reset the filters to see everything again.'}
            </p>
            {state.transactions.length === 0 ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={onAddExpense}>
                <Plus size={14} />
                Add expense
              </button>
            ) : (
              <button type="button" className="btn btn-soft btn-sm" onClick={clearFilters} disabled={!hasFilters}>
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="list">
            {filtered.map((tx) => (
              <TransactionRow key={tx.id} tx={tx} onEdit={onEdit} onDelete={onDelete} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
