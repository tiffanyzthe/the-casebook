// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Modal built on the native <dialog>: focus is trapped, Escape closes it, focus returns to
// whatever opened it.
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cx } from '../lib/cx'
import s from './Modal.module.css'

export function Modal({
  open,
  onClose,
  title,
  titleAside,
  children,
  footer,
  width = 600,
  className,
  hideTitle,
}: {
  open: boolean
  onClose: () => void
  title: ReactNode
  titleAside?: ReactNode
  children: ReactNode
  footer?: ReactNode
  width?: number
  className?: string
  hideTitle?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const opener = useRef<Element | null>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      opener.current = document.activeElement
      if (typeof d.showModal === 'function') d.showModal()
      else d.setAttribute('open', '')
    } else if (!open && d.open) {
      if (typeof d.close === 'function') d.close()
      else d.removeAttribute('open')
      if (opener.current instanceof HTMLElement && opener.current.isConnected)
        opener.current.focus()
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      className={cx(s.dialog, className)}
      style={{ width }}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onMouseDown={(e) => {
        if (e.target === ref.current) onClose()
      }}
    >
      {open && (
        <div className={s.inner}>
          <header className={cx(s.head, hideTitle && 'visually-hidden')}>
            <h2 id={titleId} className={s.title}>
              {title}
            </h2>
            {titleAside}
            <button type="button" className={s.close} onClick={onClose}>
              Close <X size={14} aria-hidden="true" />
            </button>
          </header>
          <div className={s.body}>{children}</div>
          {footer && <footer className={s.footer}>{footer}</footer>}
        </div>
      )}
    </dialog>
  )
}
