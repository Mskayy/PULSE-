import { useEffect, useRef, useState } from 'react'

/**
 * Staggered word-by-word masked reveal for editorial headlines.
 * Respects prefers-reduced-motion.
 */
export function SplitHeadline({ text, className = '', as: Component = 'h1', delayMs = 70 }) {
  const words = text.split(' ')
  return (
    <Component className={className}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0">
          <span
            className="inline-block split-word-enter"
            style={{ animationDelay: `${idx * delayMs}ms` }}
          >
            {word}
          </span>
        </span>
      ))}
    </Component>
  )
}

/**
 * Subtle GPU-composited scroll parallax for desktop media containers.
 * Automatically disabled on mobile (< 768px) and prefers-reduced-motion.
 */
export function ScrollParallax({ children, speed = 0.08, maxOffset = 22, className = '' }) {
  const containerRef = useRef(null)
  const [offset, setOffset] = useState(0)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const desktop = window.matchMedia?.('(min-width: 768px)').matches
    if (reduced || !desktop) return

    let rafId = null
    const update = () => {
      rafId = null
      const el = containerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const viewportCenter = window.innerHeight / 2
      const elCenter = rect.top + rect.height / 2
      const raw = (viewportCenter - elCenter) * speed
      const clamped = Math.max(-maxOffset, Math.min(maxOffset, raw))
      setOffset(clamped)
    }

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update)
      }
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (rafId !== null) window.cancelAnimationFrame(rafId)
    }
  }, [speed, maxOffset])

  return (
    <div ref={containerRef} className={className}>
      <div
        className="w-full h-full transition-transform duration-75 ease-out will-change-transform"
        style={{ transform: offset ? `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.05)` : 'scale(1.03)' }}
      >
        {children}
      </div>
    </div>
  )
}

