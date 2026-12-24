import { useEffect, useRef } from 'react'
import { X, CheckCircle2, AlertTriangle, Info } from 'lucide-react'
import { RISK } from '../lib/engine'
import { useStore } from '../lib/store'

export const cx = (...a) => a.filter(Boolean).join(' ')

export function Logo({ dark = false, size = 32 }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill={dark ? '#5EDCC6' : '#0B1F3F'} />
        <path d="M6.5 20.5c3 0 3-9 6-9s3 9 6 9 3-9 6-9" fill="none" stroke={dark ? '#081530' : '#5EDCC6'} strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className={cx('font-display text-[1.15rem] font-bold tracking-tight', dark ? 'text-white' : 'text-navy-800')}>PayRhythm</span>
    </span>
  )
}

export function Card({ className, children, as: Tag = 'div', ...rest }) {
  return (
    <Tag className={cx('rounded-2xl border border-paper-line bg-white p-5 shadow-card', className)} {...rest}>
      {children}
    </Tag>
  )
}

const BTN = {
  primary: 'bg-teal-400 text-navy-950 hover:bg-teal-300 shadow-sm',
  dark: 'bg-navy-800 text-white hover:bg-navy-700',
  ghost: 'bg-transparent text-navy-800 hover:bg-navy-800/5 border border-paper-line',
  soft: 'bg-teal-50 text-teal-700 hover:bg-teal-100',
  danger: 'bg-red-50 text-red-700 hover:bg-red-100',
  light: 'bg-white/10 text-white hover:bg-white/20 border border-white/20',
}
export function Button({ variant = 'primary', size = 'md', className, icon: Icon, children, ...rest }) {
  const sz = size === 'sm' ? 'px-3 py-1.5 text-sm gap-1.5' : size === 'lg' ? 'px-6 py-3.5 text-base gap-2' : 'px-4 py-2.5 text-[0.95rem] gap-2'
  return (
    <button
      type="button"
      className={cx('inline-flex items-center justify-center rounded-xl font-semibold transition active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50', sz, BTN[variant], className)}
      {...rest}
    >
      {Icon && <Icon size={size === 'lg' ? 20 : 17} aria-hidden="true" />}
      {children}
    </button>
  )
}

export function Badge({ tone = 'slate', children, className }) {
  const t = {
    slate: 'bg-slate-100 text-slate-700',
    teal: 'bg-teal-50 text-teal-700',
    navy: 'bg-navy-800 text-white',
    green: 'bg-green-100 text-green-800',
    amber: 'bg-amber-100 text-amber-800',
    red: 'bg-red-100 text-red-800',
    sky: 'bg-sky-100 text-sky-800',
  }[tone]
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold', t, className)}>{children}</span>
}

export function RiskBadge({ risk, label }) {
  const tone = risk.key === 'safe' ? 'green' : risk.key === 'caution' ? 'amber' : 'red'
  return (
    <Badge tone={tone}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: risk.color }} />
      {label || risk.label}
    </Badge>
  )
}

export function DemoBadge({ children = 'Sample data' }) {
  return <Badge tone="sky">{children}</Badge>
}

export function PageHeader({ title, sub, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 animate-rise">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold text-navy-800 sm:text-[1.7rem]">{title}</h1>
        {sub && <p className="mt-1 max-w-2xl text-[0.95rem] text-ink-soft">{sub}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  )
}

export function Stat({ icon: Icon, label, value, sub, tone = 'navy', children }) {
  const ring = { navy: 'bg-navy-800 text-teal-300', teal: 'bg-teal-50 text-teal-600', amber: 'bg-amber-100 text-amber-700', red: 'bg-red-100 text-red-700', green: 'bg-green-100 text-green-700' }[tone]
  return (
    <Card className="animate-rise">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink-mute">{label}</p>
          <p className="mt-1 font-display text-[1.65rem] font-bold leading-tight text-navy-800">{value}</p>
          {sub && <p className="mt-1 text-sm text-ink-soft">{sub}</p>}
        </div>
        {Icon && (
          <span className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-xl', ring)}>
            <Icon size={19} aria-hidden="true" />
          </span>
        )}
      </div>
      {children}
    </Card>
  )
}

export function Field({ label, hint, error, children, htmlFor }) {
  return (
    <div className="block">
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-navy-800">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-ink-mute">{hint}</p>}
      {error && <p role="alert" className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  )
}

const INPUT = 'w-full rounded-xl border border-paper-line bg-white px-3.5 py-2.5 text-[0.95rem] text-navy-800 placeholder:text-ink-mute/70 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-300/50'
export function Input({ className, invalid, ...rest }) {
  return <input className={cx(INPUT, invalid && 'border-red-400', className)} {...rest} />
}
export function Select({ className, children, ...rest }) {
  return <select className={cx(INPUT, 'pr-8', className)} {...rest}>{children}</select>
}

export function Toggle({ checked, onChange, label, id }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx('relative h-6 w-11 shrink-0 rounded-full transition', checked ? 'bg-teal-500' : 'bg-slate-300')}
    >
      <span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all', checked ? 'left-[22px]' : 'left-0.5')} />
    </button>
  )
}

export function Segmented({ value, onChange, options, label }) {
  return (
    <div role="group" aria-label={label} className="inline-flex flex-wrap rounded-xl border border-paper-line bg-white p-1">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={cx('rounded-lg px-3.5 py-1.5 text-sm font-semibold transition', value === o.id ? 'bg-navy-800 text-white' : 'text-ink-soft hover:bg-slate-100')}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Progress({ value, max = 100, color = '#14B09A', height = 10 }) {
  const w = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div className="w-full overflow-hidden rounded-full bg-slate-200/80" style={{ height }} role="progressbar" aria-valuenow={Math.round(w)} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full transition-all duration-700" style={{ width: w + '%', background: color }} />
    </div>
  )
}

export function Modal({ open, onClose, title, children, wide }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    ref.current && ref.current.focus()
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-navy-950/60 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className={cx('max-h-[90vh] w-full overflow-auto rounded-2xl bg-white p-6 shadow-2xl animate-pop focus:outline-none', wide ? 'max-w-2xl' : 'max-w-lg')}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-xl font-bold text-navy-800">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-ink-mute hover:bg-slate-100"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Toasts() {
  const { toasts } = useStore()
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[80] flex w-[min(92vw,360px)] flex-col gap-2" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto flex items-start gap-2.5 rounded-xl bg-navy-800 px-4 py-3 text-sm text-white shadow-xl animate-pop">
          {t.tone === 'warn' ? <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-300" /> : t.tone === 'info' ? <Info size={18} className="mt-0.5 shrink-0 text-sky-300" /> : <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-teal-300" />}
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  )
}

export function Callout({ tone = 'info', title, children, icon: Icon = Info }) {
  const t = { info: 'border-sky-200 bg-sky-50 text-sky-900', warn: 'border-amber-200 bg-amber-50 text-amber-900', ok: 'border-teal-200 bg-teal-50 text-teal-900', bad: 'border-red-200 bg-red-50 text-red-900' }[tone]
  return (
    <div className={cx('flex gap-3 rounded-xl border p-3.5 text-sm', t)}>
      <Icon size={19} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? 'mt-0.5' : ''}>{children}</div>
      </div>
    </div>
  )
}

export function ChartTip({ active, payload, label, labelFmt, valFmt }) {
  if (!active || !payload || !payload.length) return null
  return (
    <div className="rounded-xl border border-paper-line bg-white px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 font-semibold text-navy-800">{labelFmt ? labelFmt(label) : label}</p>
      {payload
        .filter((p) => p.value !== undefined && p.value !== null && !p.hide)
        .map((p) => (
          <p key={p.dataKey + p.name} className="flex items-center gap-1.5 text-ink-soft">
            <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.stroke || p.fill }} />
            {p.name}: <span className="font-semibold text-navy-800">{valFmt ? valFmt(p.value, p) : p.value}</span>
          </p>
        ))}
    </div>
  )
}

export function riskTone(risk) {
  return risk.key === 'safe' ? 'green' : risk.key === 'caution' ? 'amber' : 'red'
}
export { RISK }
