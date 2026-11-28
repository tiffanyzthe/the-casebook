// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// A small anchored panel (paper picker, thread pop-up). Escape or a click outside closes it.
import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { X } from 'lucide-react'
import { cx } from '../lib/cx'
import s from './Popover.module.css'

export function Popover({
  open,
  onClose,
  label,
  heading,
  children,
  className,
  style,
  anchorRef,
}: {
  open: boolean
  onClose: () => void
  label: string
  heading?: ReactNode
  children: ReactNode
  className?: string
  style?: CSSProperties
  anchorRef?: RefObject<HTMLElement | null>
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (ref.current?.contains(t) || anchorRef?.current?.contains(t)) return
      // Clicks inside an open modal dialog belong to that dialog, not to us.
      if (t instanceof Element && t.closest('dialog[open]')) return
      onClose()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    const first = ref.current?.querySelector<HTMLElement>(
      'input, select, textarea, button:not([data-close])',
    )
    first?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open, onClose, anchorRef])

  if (!open) return null
  return (
    <div ref={ref} role="dialog" aria-label={label} className={cx(s.pop, className)} style={style}>
      <div className={s.head}>
        <span className={s.heading}>{heading ?? label}</span>
        <button type="button" className={s.close} onClick={onClose} data-close>
          Close <X size={13} aria-hidden="true" />
        </button>
      </div>
      {children}
    </div>
  )
}
