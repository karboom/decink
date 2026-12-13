// Local shadcn/ui component set for the React sandbox.
//
// shadcn/ui ships components as copy-in source, not as a runtime library, so the
// sandbox carries the same minimal styled set the Vue side has
// (`src/preview/shadcn/index.ts`) and reuses `src/preview/shadcn.css` verbatim:
// identical class names, identical token contract (`hsl(var(--primary))`).
// That keeps the two shadcn sandboxes visually interchangeable and avoids
// pulling Tailwind into the React bundle.

import type { CSSProperties, ReactNode } from 'react'

const cx = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(' ')

type Size = 'sm' | 'md' | 'lg'

interface Common {
  style?: CSSProperties
  children?: ReactNode
}

export type ButtonVariant = 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive'

export function Button({
  variant = 'default',
  size = 'md',
  type = 'button',
  disabled,
  onClick,
  style,
  children,
}: Common & {
  variant?: ButtonVariant
  size?: Size
  type?: 'button' | 'submit'
  disabled?: boolean
  onClick?: () => void
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      style={style}
      className={cx('sc-btn', `sc-btn--${variant}`, `sc-btn--${size}`)}
    >
      {children}
    </button>
  )
}

export function Input({
  value = '',
  onChange,
  type = 'text',
  placeholder,
  disabled,
  style,
}: Omit<Common, 'children'> & {
  value?: string
  onChange?: (value: string) => void
  type?: string
  placeholder?: string
  disabled?: boolean
}) {
  return (
    <input
      className="sc-input"
      type={type}
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      style={style}
      onChange={(e) => onChange?.(e.target.value)}
    />
  )
}

export function Textarea({
  value = '',
  onChange,
  rows = 3,
  placeholder,
  disabled,
  style,
}: Omit<Common, 'children'> & {
  value?: string
  onChange?: (value: string) => void
  rows?: number
  placeholder?: string
  disabled?: boolean
}) {
  return (
    <textarea
      className="sc-input sc-textarea"
      rows={rows}
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      style={style}
      onChange={(e) => onChange?.(e.target.value)}
    />
  )
}

export type Option = string | { label: string; value: string }

const option = (o: Option) => (typeof o === 'string' ? { label: o, value: o } : o)

export function Select({
  value = '',
  onChange,
  options = [],
  placeholder,
  disabled,
  style,
}: Omit<Common, 'children'> & {
  value?: string
  onChange?: (value: string) => void
  options?: Option[]
  placeholder?: string
  disabled?: boolean
}) {
  return (
    <select
      className="sc-input sc-select"
      value={value}
      disabled={disabled}
      style={style}
      onChange={(e) => onChange?.(e.target.value)}
    >
      {placeholder ? (
        <option value="" disabled>
          {placeholder}
        </option>
      ) : null}
      {options.map(option).map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}

export function Badge({ variant = 'default', style, children }: Common & { variant?: string }) {
  return (
    <span className={cx('sc-badge', `sc-badge--${variant}`)} style={style}>
      {children}
    </span>
  )
}

export function Card({ style, children }: Common) {
  return (
    <div className="sc-card" style={style}>
      {children}
    </div>
  )
}

export function CardHeader({ children }: Common) {
  return <div className="sc-card__header">{children}</div>
}

export function CardTitle({ children }: Common) {
  return <div className="sc-card__title">{children}</div>
}

export function CardContent({ children }: Common) {
  return <div className="sc-card__content">{children}</div>
}

export function Alert({ variant = 'default', title, style, children }: Common & { variant?: string; title?: string }) {
  return (
    <div className={cx('sc-alert', `sc-alert--${variant}`)} style={style}>
      <span className="sc-alert__dot" />
      <div className="sc-alert__body">
        {title ? <div className="sc-alert__title">{title}</div> : null}
        {children ? <div className="sc-alert__desc">{children}</div> : null}
      </div>
    </div>
  )
}

export function Switch({
  checked = false,
  onChange,
  disabled,
  style,
}: Omit<Common, 'children'> & { checked?: boolean; onChange?: (checked: boolean) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      style={style}
      className={cx('sc-switch', checked && 'is-on')}
      onClick={() => onChange?.(!checked)}
    >
      <span className="sc-switch__thumb" />
    </button>
  )
}

export function Checkbox({
  checked = false,
  onChange,
  disabled,
  children,
}: Omit<Common, 'style'> & { checked?: boolean; onChange?: (checked: boolean) => void; disabled?: boolean }) {
  return (
    <label className={cx('sc-checkbox', disabled && 'is-disabled')}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange?.(e.target.checked)} />
      <span className="sc-checkbox__box">{checked ? '✓' : ''}</span>
      {children ? <span className="sc-checkbox__label">{children}</span> : null}
    </label>
  )
}

export function Tabs({
  value = '',
  onChange,
  options = [],
  style,
}: Omit<Common, 'children'> & { value?: string; onChange?: (value: string) => void; options?: Option[] }) {
  return (
    <div className="sc-tabs" style={style}>
      {options.map(option).map((o) => (
        <button
          key={o.value}
          type="button"
          className={cx('sc-tab', value === o.value && 'is-active')}
          onClick={() => onChange?.(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Dialog({
  open = false,
  onClose,
  title,
  children,
}: Common & { open?: boolean; onClose?: () => void; title?: string }) {
  if (!open) return null
  return (
    <div className="sc-overlay" onClick={onClose}>
      <div className="sc-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="sc-dialog__head">
          <div className="sc-dialog__title">{title ?? ''}</div>
          <button type="button" className="sc-dialog__close" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="sc-dialog__body">{children}</div>
      </div>
    </div>
  )
}

export function Progress({ value = 0, max = 100, style }: Omit<Common, 'children'> & { value?: number; max?: number }) {
  return (
    <div className="sc-progress" style={style}>
      <div className="sc-progress__bar" style={{ width: `${Math.max(0, Math.min(100, (value / max) * 100))}%` }} />
    </div>
  )
}

export function Avatar({ text, children }: Common & { text?: string }) {
  return <span className="sc-avatar">{text ?? children}</span>
}

export function Separator({ style }: Omit<Common, 'children'>) {
  return <div className="sc-separator" role="separator" style={style} />
}

export function Label({ children }: Common) {
  return <label className="sc-label">{children}</label>
}
