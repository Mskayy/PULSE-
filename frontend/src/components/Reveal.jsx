import { useEffect, useRef, useState } from 'react'

/**
 * Lightweight IntersectionObserver reveal wrapper.
 * Triggers once when entering the viewport and respects prefers-reduced-motion.
 */
export default function Reveal({
  children,
  variant = 'fade-up',
  delay = 0,
  className = '',
  as: Component = 'div',
}) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  })

  useEffect(() => {
    if (visible) return
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [visible])

  const variantClass =
    variant === 'fade-in'
      ? 'reveal-fade'
      : variant === 'slide-up'
      ? 'reveal-slide-up'
      : 'reveal-fade-up'

  return (
    <Component
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`reveal-base ${variantClass} ${visible ? 'reveal-visible' : ''} ${className}`.trim()}
    >
      {children}
    </Component>
  )
}

