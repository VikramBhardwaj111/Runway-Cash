import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'
import { useFinance } from '../../context/useFinance.js'

const ICONS = {
  good: CheckCircle2,
  info: Info,
  warn: AlertTriangle,
  bad: XCircle,
}

export default function Toast() {
  const { toasts } = useFinance()
  if (!toasts.length) return null

  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.tone] || Info
        return (
          <div key={toast.id} className={`toast tone-${toast.tone}`}>
            <Icon size={16} />
            <span>{toast.message}</span>
          </div>
        )
      })}
    </div>
  )
}
