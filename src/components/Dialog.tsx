import { X } from 'lucide-react'
import { AnimatePresence, useIsPresent } from 'motion/react'
import * as m from 'motion/react-m'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { useMedia } from '../state/settings'

type Kind = 'drawer' | 'center' | 'assistant' | 'guide'
interface Props {
  open: boolean
  onClose: () => void
  title: string
  kind?: Kind
  children: ReactNode
  footer?: ReactNode
  headExtra?: ReactNode
  /** Hide the visible title but keep it for screen readers */
  lead?: ReactNode
}

let openCount = 0

/**
 * Built on the native <dialog>, which traps focus, makes the page behind it inert,
 * and closes on Escape. This adds the blur, the motion, and focus return.
 */
export function Dialog(props: Props) {
  return <AnimatePresence>{props.open && <DialogInner {...props} />}</AnimatePresence>
}

function DialogInner({ onClose, title, kind = 'center', children, footer, headExtra, lead }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  const present = useIsPresent()
  const phone = useMedia('(max-width: 767px)')
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    const dlg = ref.current!
    const from = document.activeElement as HTMLElement | null
    dlg.showModal()
    openCount++
    document.documentElement.dataset.overlay = ''
    return () => {
      openCount--
      if (!openCount) delete document.documentElement.dataset.overlay
      if (from?.isConnected) from.focus({ preventScroll: true })
      else document.querySelector<HTMLElement>('main input[type=search]')?.focus({ preventScroll: true })
    }
  }, [])

  const away = phone ? { y: 60, opacity: 0 } : kind === 'drawer' ? { x: 70, opacity: 0 } : kind === 'center' ? { y: 18, scale: 0.97, opacity: 0 } : { scale: 0.25, opacity: 0 }
  return (
    <dialog
      ref={ref}
      className="dlg"
      aria-labelledby={id}
      data-leaving={present ? undefined : ''}
      onCancel={(e) => {
        e.preventDefault()
        close.current()
      }}
    >
      <div className="dlg-veil" onMouseDown={() => close.current()} />
      <m.div
        className={`dlg-card dlg-${kind}`}
        initial={away}
        animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
        exit={{ ...away, transition: { duration: 0.17 } }}
        transition={{ type: 'spring', stiffness: 380, damping: 34, mass: 0.8 }}
      >
        <div className="dlg-head">
          {lead}
          <h2 id={id}>{title}</h2>
          {headExtra}
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="dlg-body" tabIndex={-1}>{children}</div>
        {footer && <div className="dlg-foot">{footer}</div>}
      </m.div>
    </dialog>
  )
}
