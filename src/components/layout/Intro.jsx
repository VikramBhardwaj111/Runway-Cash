import { useEffect, useState } from 'react'
import Logo from '../ui/Logo.jsx'

export default function Intro() {
  const [playing, setPlaying] = useState(() => {
    if (typeof window === 'undefined') return false
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    return true
  })

  useEffect(() => {
    if (!playing) return undefined
    const timer = window.setTimeout(() => setPlaying(false), 1050)
    return () => window.clearTimeout(timer)
  }, [playing])

  if (!playing) return null

  return (
    <div className="intro" aria-hidden="true">
      <div className="intro-mark">
        <Logo size={54} />
        <span className="intro-name">Runway Cash</span>
        <span className="intro-tag">Your money, your pace</span>
      </div>
    </div>
  )
}
