import { useEffect } from 'react'
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react'
import { Button } from '../../components/ui/index.js'
import { cn } from '../../utils/cn.js'

export function AdminAlert({ type = 'info', message, onDismiss }) {
  if (!message) return null
  const styles =
    type === 'error'
      ? 'border-soft-pink/90 bg-soft-pink-soft/95 text-deep-purple'
      : type === 'success'
        ? 'border-sky-blue/85 bg-sky-blue-soft/90 text-deep-purple'
        : 'border-lavender/75 bg-lavender-soft/85 text-deep-purple'

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      aria-live={type === 'error' ? 'assertive' : 'polite'}
      className={cn(
        'flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-xs sm:text-sm',
        styles,
      )}
    >
      <div className="flex items-start gap-2.5">
        {type === 'error' ? (
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-[var(--danger-ink)]" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-deep-purple" aria-hidden="true" />
        )}
        <span className="font-medium leading-relaxed">{message}</span>
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded-lg p-1 text-ink-muted hover:bg-deep-purple/10 hover:text-deep-purple cursor-pointer"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  )
}

export function AdminSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-12 text-sm text-ink-muted">
      <Loader2 className="size-4 animate-spin text-deep-purple" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

export function AdminPanelHeader({ title, description, actions }) {
  return (
    <div className="flex flex-col gap-3 border-b border-deep-purple/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <h1 className="font-display text-xl sm:text-2xl font-bold text-deep-purple">
          {title}
        </h1>
        {description ? (
          <p className="text-xs sm:text-sm text-ink-muted">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

const INPUT_BASE =
  'w-full rounded-xl border border-[var(--input-border)] bg-[var(--input-bg)] px-3 py-2 text-xs sm:text-sm text-deep-purple placeholder:text-ink-subtle transition-colors focus:border-[var(--input-focus-border)] focus:bg-[var(--input-focus-bg)] disabled:opacity-60'

export function TextField({
  id,
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  required = false,
  helper,
  disabled = false,
}) {
  return (
    <div className="space-y-1">
      <label
        htmlFor={id}
        className="block font-mono text-[0.68rem] font-semibold uppercase tracking-wider text-ink-subtle"
      >
        {label}
        {required ? <span className="ml-0.5 text-[var(--danger-ink)]">*</span> : null}
      </label>
      <input
        id={id}
        type={type}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        className={INPUT_BASE}
      />
      {helper ? <p className="text-[0.7rem] text-ink-subtle">{helper}</p> : null}
    </div>
  )
}

export function TextAreaField({
  id,
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
  required = false,
  helper,
  disabled = false,
}) {
  return (
    <div className="space-y-1">
      <label
        htmlFor={id}
        className="block font-mono text-[0.68rem] font-semibold uppercase tracking-wider text-ink-subtle"
      >
        {label}
        {required ? <span className="ml-0.5 text-[var(--danger-ink)]">*</span> : null}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        className={cn(INPUT_BASE, 'resize-y')}
      />
      {helper ? <p className="text-[0.7rem] text-ink-subtle">{helper}</p> : null}
    </div>
  )
}

export function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  disabled = false,
}) {
  return (
    <div className="space-y-1">
      <label
        htmlFor={id}
        className="block font-mono text-[0.68rem] font-semibold uppercase tracking-wider text-ink-subtle"
      >
        {label}
      </label>
      <select
        id={id}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={INPUT_BASE}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}

export function ToggleField({ id, label, description, checked, onChange, disabled = false }) {
  return (
    <label
      htmlFor={id}
      className="flex items-start gap-2.5 rounded-xl border border-deep-purple/12 bg-cream-muted/45 px-3 py-2.5 cursor-pointer"
    >
      <input
        id={id}
        type="checkbox"
        checked={Boolean(checked)}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
        className="mt-0.5 size-4 accent-[#382B52] cursor-pointer"
      />
      <span className="min-w-0 space-y-0.5">
        <span className="block text-xs sm:text-sm font-semibold text-deep-purple">
          {label}
        </span>
        {description ? (
          <span className="block text-[0.72rem] text-ink-muted">{description}</span>
        ) : null}
      </span>
    </label>
  )
}

export function ConfirmDialog({
  open,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, busy, onCancel])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-title"
      onClick={() => {
        if (!busy) onCancel()
      }}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#151022]/65 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="surface-bento w-full max-w-md space-y-4 border-deep-purple/20 bg-cream p-5 sm:p-6 shadow-bento-hover"
      >
        <div className="space-y-1.5">
          <h2
            id="admin-confirm-title"
            className="font-display text-lg font-bold text-deep-purple"
          >
            {title}
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed text-ink-muted">
            {message}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={busy}
            onClick={onCancel}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={danger ? 'primary' : 'accent'}
            size="sm"
            disabled={busy}
            onClick={onConfirm}
            className={danger ? 'bg-[#BE185D] border-[#BE185D] hover:bg-[#9D174D]' : ''}
          >
            {busy ? 'Processing...' : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
