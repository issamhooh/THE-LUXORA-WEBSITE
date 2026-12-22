import clsx from 'clsx'
import { Check, CircleAlert } from 'lucide-react'
import { useStore } from '../../context/StoreContext'

export interface ConfirmState {
  title: string
  text?: string
  confirmLabel: string
  cancelLabel: string
  danger?: boolean
  onConfirm: () => void
}

export function ConfirmDialog({
  state,
  onClose
}: {
  state: ConfirmState | null
  onClose: () => void
}) {
  const { dir } = useStore()
  if (!state) return null

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby={state.text ? 'confirm-dialog-text' : undefined}
        data-testid="confirm-dialog"
        className="w-full max-w-md rounded-[1.75rem] border border-luxora-gold/25 bg-[#110f13] p-5 shadow-modal sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <span
            className={clsx(
              'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border',
              state.danger
                ? 'border-luxora-danger/30 bg-luxora-danger/10 text-luxora-danger'
                : 'border-luxora-gold/30 bg-luxora-gold/10 text-luxora-goldLight'
            )}
          >
            {state.danger ? (
              <CircleAlert className="h-5 w-5" />
            ) : (
              <Check className="h-5 w-5" />
            )}
          </span>
          <div className="min-w-0">
            <h2
              id="confirm-dialog-title"
              className="text-base font-bold leading-7 text-luxora-cream"
            >
              {state.title}
            </h2>
            {state.text ? (
              <p
                id="confirm-dialog-text"
                className="mt-1.5 text-[13px] leading-6 text-luxora-muted"
              >
                {state.text}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            data-testid="confirm-cancel"
            className="btn-ghost-cream btn-md"
          >
            {state.cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              onClose()
              state.onConfirm()
            }}
            data-testid="confirm-ok"
            className={clsx(
              'btn-md',
              state.danger
                ? 'btn bg-luxora-danger text-white hover:brightness-110'
                : 'btn-gold'
            )}
          >
            {state.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
