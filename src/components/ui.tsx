import { cloneElement, forwardRef, isValidElement, useId, type ButtonHTMLAttributes, type ReactElement, type ReactNode } from 'react'
import { AlertTriangle, ShieldCheck } from 'lucide-react'
import { DISCLAIMER } from '../lib/constants'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/* ---------- Button ---------- */

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'soft'
  size?: 'sm' | 'md' | 'lg'
  icon?: ReactNode
  iconRight?: ReactNode
  loading?: boolean
  block?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', icon, iconRight, loading, block, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx('btn', `btn--${variant}`, `btn--${size}`, block && 'btn--block', loading && 'is-loading', className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <span className="btn-spinner" aria-hidden="true" /> : icon}
      {children && <span className="btn-label">{children}</span>}
      {!loading && iconRight}
    </button>
  )
})

export function IconButton({
  label,
  children,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" className={cx('icon-btn', className)} aria-label={label} title={label} {...rest}>
      {children}
    </button>
  )
}

/* ---------- Form fields ---------- */

type FieldProps = {
  label: ReactNode
  hint?: ReactNode
  error?: string
  optional?: boolean
  required?: boolean
  children: ReactElement<Record<string, unknown>>
  className?: string
}

/** Wires a label, hint and error to its single input child via ids. */
export function Field({ label, hint, error, optional, required, children, className }: FieldProps) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errId = error ? `${id}-err` : undefined
  const describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined
  const control = isValidElement(children)
    ? cloneElement(children, {
        id,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined,
        'aria-required': required || undefined,
      })
    : children
  return (
    <div className={cx('field', error && 'field--error', className)}>
      <label className="field-label" htmlFor={id}>
        {label}
        {optional && <span className="field-optional">optional</span>}
        {required && <span className="field-required" aria-hidden="true">required</span>}
      </label>
      {hint && (
        <p className="field-hint" id={hintId}>
          {hint}
        </p>
      )}
      {control}
      {error && (
        <p className="field-error" id={errId} role="alert">
          <AlertTriangle size={15} aria-hidden="true" /> {error}
        </p>
      )}
    </div>
  )
}

/* ---------- Chips ---------- */

export function Chip({
  children,
  onClick,
  selected,
  icon,
  tone,
}: {
  children: ReactNode
  onClick?: () => void
  selected?: boolean
  icon?: ReactNode
  tone?: string
}) {
  return (
    <button
      type="button"
      className={cx('chip', selected && 'is-selected', tone && `tone-${tone}`)}
      onClick={onClick}
      aria-pressed={selected === undefined ? undefined : selected}
    >
      {icon}
      {children}
    </button>
  )
}

/* ---------- Segmented control (radio group) ---------- */

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string
  value: T
  options: { value: T; label: ReactNode; icon?: ReactNode; hint?: string }[]
  onChange: (v: T) => void
  className?: string
}) {
  const name = useId()
  return (
    <fieldset className={cx('segmented', className)}>
      <legend className="sr-only">{label}</legend>
      {options.map((o) => (
        <label key={o.value} className={cx('segmented-option', value === o.value && 'is-selected')}>
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
          {o.icon}
          <span>
            <span className="segmented-label">{o.label}</span>
            {o.hint && <span className="segmented-hint">{o.hint}</span>}
          </span>
        </label>
      ))}
    </fieldset>
  )
}

/* ---------- Switch ---------- */

export function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  description?: string
}) {
  const id = useId()
  return (
    <div className="switch-row">
      <div>
        <label htmlFor={id} className="switch-title">
          {label}
        </label>
        {description && (
          <p className="switch-desc" id={`${id}-d`}>
            {description}
          </p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={description ? `${id}-d` : undefined}
        className={cx('switch', checked && 'is-on')}
        onClick={() => onChange(!checked)}
      >
        <span className="switch-thumb" />
      </button>
    </div>
  )
}

/* ---------- Notes / callouts ---------- */

export function SafetyNote({ children = DISCLAIMER, compact }: { children?: ReactNode; compact?: boolean }) {
  return (
    <p className={cx('safety-note', compact && 'safety-note--compact')}>
      <ShieldCheck size={18} aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}

export function Callout({
  tone = 'info',
  icon,
  title,
  children,
  action,
}: {
  tone?: 'info' | 'warn' | 'danger' | 'success'
  icon?: ReactNode
  title?: ReactNode
  children?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className={cx('callout', `callout--${tone}`)} role={tone === 'danger' ? 'alert' : undefined}>
      {icon && <span className="callout-icon" aria-hidden="true">{icon}</span>}
      <div className="callout-body">
        {title && <p className="callout-title">{title}</p>}
        {children && <div className="callout-text">{children}</div>}
      </div>
      {action && <div className="callout-action">{action}</div>}
    </div>
  )
}

export function TypingDots({ label = 'Loading' }: { label?: string }) {
  return (
    <span className="typing-dots" role="status" aria-label={label}>
      <i />
      <i />
      <i />
    </span>
  )
}
