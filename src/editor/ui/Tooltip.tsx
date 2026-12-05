import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode
} from 'react'
import { createPortal } from 'react-dom'

export interface TooltipProps {
  label: string
  /** Keyboard hint shown after the label, e.g. "⌘D". */
  shortcut?: string
  side?: 'top' | 'bottom'
  children: ReactNode
}

/**
 * Instant tooltip. Rendered in a portal so it is never clipped by the page's
 * `overflow: hidden` or scaled by the canvas zoom.
 */
export function Tooltip({ label, shortcut, side = 'top', children }: TooltipProps) {
  const anchorRef = useRef<HTMLSpanElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null)

  const hide = useCallback(() => {
    window.clearTimeout(timer.current)
    setPosition(null)
  }, [])

  const show = useCallback(() => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      const rect = anchorRef.current?.getBoundingClientRect()
      if (!rect) return
      const x = Math.min(Math.max(rect.left + rect.width / 2, 48), window.innerWidth - 48)
      setPosition({ x, y: side === 'top' ? rect.top - 6 : rect.bottom + 6 })
    }, 280)
  }, [side])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  useEffect(() => {
    if (!position) return
    const close = () => setPosition(null)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [position])

  return (
    <>
      <span
        ref={anchorRef}
        className="ls-tooltip-anchor"
        onMouseEnter={show}
        onMouseLeave={hide}
        onPointerDown={hide}
        onFocus={show}
        onBlur={hide}
      >
        {children}
      </span>
      {position &&
        typeof document !== 'undefined' &&
        createPortal(
          <span
            role="tooltip"
            className={`ls-tooltip${side === 'bottom' ? ' is-bottom' : ''}`}
            style={{ left: position.x, top: position.y }}
          >
            {label}
            {shortcut && <kbd>{shortcut}</kbd>}
          </span>,
          document.body
        )}
    </>
  )
}
