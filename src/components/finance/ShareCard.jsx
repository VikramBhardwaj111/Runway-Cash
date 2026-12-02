import { useCallback, useEffect, useRef, useState } from 'react'
import { Copy, Download, Share2 } from 'lucide-react'
import Modal from '../ui/Modal.jsx'
import { useFinance } from '../../context/useFinance.js'

const SIZE = 1080
const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + width, y, x + width, y + height, r)
  ctx.arcTo(x + width, y + height, x, y + height, r)
  ctx.arcTo(x, y + height, x, y, r)
  ctx.arcTo(x, y, x + width, y, r)
  ctx.closePath()
}

function drawMark(ctx, x, y, size) {
  const tile = ctx.createLinearGradient(x, y, x + size, y + size)
  tile.addColorStop(0, '#58b2ff')
  tile.addColorStop(0.55, '#1683f0')
  tile.addColorStop(1, '#0062c4')
  ctx.fillStyle = tile
  roundRect(ctx, x, y, size, size, size * 0.25)
  ctx.fill()

  ctx.save()
  roundRect(ctx, x, y, size, size, size * 0.25)
  ctx.clip()

  ctx.fillStyle = 'rgba(255,255,255,0.18)'
  ctx.beginPath()
  ctx.moveTo(x + size * 0.32, y + size * 0.28)
  ctx.lineTo(x + size * 0.68, y + size * 0.28)
  ctx.lineTo(x + size * 0.58, y + size * 0.77)
  ctx.lineTo(x + size * 0.42, y + size * 0.77)
  ctx.closePath()
  ctx.fill()

  ctx.strokeStyle = 'rgba(255,255,255,0.9)'
  ctx.lineWidth = size * 0.05
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x + size * 0.32, y + size * 0.28)
  ctx.lineTo(x + size * 0.68, y + size * 0.28)
  ctx.stroke()

  ctx.lineWidth = size * 0.042
  ;[0.38, 0.5, 0.62].forEach((offset) => {
    ctx.beginPath()
    ctx.moveTo(x + size * 0.5, y + size * offset)
    ctx.lineTo(x + size * 0.5, y + size * (offset + 0.065))
    ctx.stroke()
  })

  ctx.fillStyle = '#a9ffbd'
  ctx.beginPath()
  ctx.arc(x + size * 0.5, y + size * 0.28, size * 0.052, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawCard(canvas, stats) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const { daysLeft, dayNumber, runwayDays, leftShare, usedShare } = stats

  canvas.width = SIZE
  canvas.height = SIZE
  ctx.clearRect(0, 0, SIZE, SIZE)

  const bg = ctx.createLinearGradient(0, 0, SIZE, SIZE)
  bg.addColorStop(0, '#05070f')
  bg.addColorStop(1, '#0b1226')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, SIZE, SIZE)

  const topGlow = ctx.createRadialGradient(SIZE * 0.78, SIZE * 0.1, 0, SIZE * 0.78, SIZE * 0.1, SIZE * 0.75)
  topGlow.addColorStop(0, 'rgba(41,151,255,0.34)')
  topGlow.addColorStop(0.55, 'rgba(94,92,230,0.14)')
  topGlow.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = topGlow
  ctx.fillRect(0, 0, SIZE, SIZE)

  const bottomGlow = ctx.createRadialGradient(SIZE * 0.08, SIZE * 0.95, 0, SIZE * 0.08, SIZE * 0.95, SIZE * 0.62)
  bottomGlow.addColorStop(0, 'rgba(48,209,88,0.16)')
  bottomGlow.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = bottomGlow
  ctx.fillRect(0, 0, SIZE, SIZE)

  ctx.strokeStyle = 'rgba(255,255,255,0.09)'
  ctx.lineWidth = 2
  roundRect(ctx, 32, 32, SIZE - 64, SIZE - 64, 46)
  ctx.stroke()

  drawMark(ctx, 80, 84, 68)

  ctx.fillStyle = '#f5f5f7'
  ctx.font = `600 34px ${FONT}`
  ctx.fillText('Runway Cash', 172, 118)
  ctx.fillStyle = 'rgba(245,245,247,0.52)'
  ctx.font = `400 22px ${FONT}`
  ctx.fillText('Personal runway', 172, 150)

  ctx.fillStyle = 'rgba(245,245,247,0.55)'
  ctx.font = `500 24px ${FONT}`
  ctx.fillText('DAYS OF RUNWAY LEFT', 80, 402)

  ctx.textAlign = 'right'
  ctx.fillStyle = 'rgba(245,245,247,0.4)'
  ctx.font = `500 22px ${FONT}`
  ctx.fillText(`DAY ${dayNumber} OF ${runwayDays}`, SIZE - 80, 402)
  ctx.textAlign = 'left'

  const numberGradient = ctx.createLinearGradient(0, 430, 0, 660)
  numberGradient.addColorStop(0, '#ffffff')
  numberGradient.addColorStop(1, '#9fc8ff')
  ctx.fillStyle = numberGradient
  ctx.font = `700 250px ${FONT}`
  const numberText = String(daysLeft)
  ctx.fillText(numberText, 72, 650)

  const numberWidth = ctx.measureText(numberText).width
  ctx.fillStyle = 'rgba(245,245,247,0.6)'
  ctx.font = `500 54px ${FONT}`
  ctx.fillText(daysLeft === 1 ? 'day' : 'days', 88 + numberWidth, 650)

  ctx.fillStyle = 'rgba(245,245,247,0.72)'
  ctx.font = `400 32px ${FONT}`
  ctx.fillText(`${Math.round(leftShare * 100)}% of my money is still here`, 80, 722)

  const barX = 80
  const barY = 792
  const barWidth = SIZE - 160
  const barHeight = 16
  ctx.fillStyle = 'rgba(255,255,255,0.1)'
  roundRect(ctx, barX, barY, barWidth, barHeight, 8)
  ctx.fill()

  const usedWidth = Math.max(barHeight, Math.min(barWidth, barWidth * usedShare))
  const barFill = ctx.createLinearGradient(barX, 0, barX + barWidth, 0)
  barFill.addColorStop(0, '#2997ff')
  barFill.addColorStop(1, '#bf5af2')
  ctx.fillStyle = barFill
  roundRect(ctx, barX, barY, usedWidth, barHeight, 8)
  ctx.fill()

  ctx.fillStyle = 'rgba(245,245,247,0.4)'
  ctx.font = `400 22px ${FONT}`
  ctx.fillText(`${Math.round(usedShare * 100)}% used`, barX, barY + 58)
  ctx.textAlign = 'right'
  ctx.fillText(`${Math.round(leftShare * 100)}% left`, barX + barWidth, barY + 58)
  ctx.textAlign = 'left'

  ctx.strokeStyle = 'rgba(255,255,255,0.08)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(80, 928)
  ctx.lineTo(SIZE - 80, 928)
  ctx.stroke()

  ctx.fillStyle = 'rgba(245,245,247,0.5)'
  ctx.font = `400 24px ${FONT}`
  ctx.fillText('No account. No tracking. Just a runway.', 80, 984)

  ctx.textAlign = 'right'
  ctx.fillStyle = 'rgba(245,245,247,0.35)'
  ctx.font = `500 20px ${FONT}`
  ctx.fillText('runwaycash', SIZE - 80, 984)
  ctx.textAlign = 'left'
}

function shareTextFor(stats) {
  return `My money lasts ${stats.daysLeft} more ${stats.daysLeft === 1 ? 'day' : 'days'} — day ${stats.dayNumber} of ${stats.runwayDays}, ${Math.round(
    stats.leftShare * 100
  )}% still in hand. Tracking it privately with Runway Cash.`
}

export default function ShareCard({ open, onClose }) {
  const { financials, notify } = useFinance()
  const canvasRef = useRef(null)
  const [busy, setBusy] = useState(false)

  const total = financials.totalFunds > 0 ? financials.totalFunds : 0
  // Money moved to savings is still yours, so count it as remaining.
  const leftShare = total > 0 ? Math.max(0, Math.min(1, (financials.remaining + financials.saved) / total)) : 0
  const stats = {
    daysLeft: financials.daysLeft,
    dayNumber: financials.dayNumber,
    runwayDays: financials.runwayDays,
    leftShare,
    usedShare: 1 - leftShare,
  }

  useEffect(() => {
    if (!open) return undefined
    let cancelled = false
    const paint = () => {
      if (cancelled || !canvasRef.current) return
      drawCard(canvasRef.current, stats)
    }
    paint()
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(paint).catch(() => {})
    }
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, stats.daysLeft, stats.dayNumber, stats.runwayDays, leftShare])

  const getBlob = useCallback(
    () =>
      new Promise((resolve) => {
        const canvas = canvasRef.current
        if (!canvas) {
          resolve(null)
          return
        }
        canvas.toBlob((blob) => resolve(blob), 'image/png')
      }),
    []
  )

  const download = useCallback(async () => {
    setBusy(true)
    try {
      const blob = await getBlob()
      if (!blob) {
        notify('Could not build the card image', 'bad')
        return
      }
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `runway-card-${financials.dayNumber}.png`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      notify('Card saved as a PNG', 'good')
    } finally {
      setBusy(false)
    }
  }, [financials.dayNumber, getBlob, notify])

  const share = useCallback(async () => {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      await download()
      return
    }
    setBusy(true)
    try {
      const blob = await getBlob()
      const text = shareTextFor(stats)
      const url = `${window.location.origin}${window.location.pathname}`
      if (blob && typeof File !== 'undefined' && navigator.canShare) {
        const file = new File([blob], 'runway-cash.png', { type: 'image/png' })
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], text, title: 'My runway' })
          return
        }
      }
      await navigator.share({ text, url, title: 'My runway' })
    } catch (error) {
      if (error && error.name === 'AbortError') return
      notify('Sharing is unavailable here — the PNG was downloaded instead', 'info')
      await download()
    } finally {
      setBusy(false)
    }
  }, [download, getBlob, notify])

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareTextFor(stats))
      notify('Summary copied', 'good')
    } catch {
      notify('Clipboard is blocked in this browser', 'bad')
    }
  }, [notify, stats])

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Share your runway"
      description="A card with the days left and the money still in hand — no rupee amounts, no personal details."
    >
      <div className="share-preview">
        <canvas ref={canvasRef} className="share-canvas" aria-label="Your shareable runway card" />
      </div>

      <div className="share-actions">
        <button type="button" className="btn btn-primary" onClick={share} disabled={busy}>
          <Share2 size={15} />
          Share card
        </button>
        <button type="button" className="btn btn-soft" onClick={download} disabled={busy}>
          <Download size={15} />
          Save PNG
        </button>
        <button type="button" className="btn btn-ghost" onClick={copy}>
          <Copy size={15} />
          Copy text
        </button>
      </div>

      <p className="share-fine">
        Shared images leave your browser only when you send them. Your balance and expenses stay
        here.
      </p>
    </Modal>
  )
}
