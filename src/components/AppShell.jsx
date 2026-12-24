import { useMemo, useState } from 'react'
import { Bell, HeartPulse, LayoutDashboard, ListChecks, LogOut, Menu, PiggyBank, Receipt, Settings, TrendingUp, X } from 'lucide-react'
import { Badge, Logo, cx } from './ui'
import { buildAlerts } from '../lib/alerts'
import { go } from '../lib/router'
import { useModel, useStore } from '../lib/store'

export const NAV = [
  { id: 'app-dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'app-income', label: 'My Income', icon: TrendingUp },
  { id: 'app-payments', label: 'My Payments', icon: Receipt },
  { id: 'app-planner', label: 'Payment Planner', icon: ListChecks },
  { id: 'app-alerts', label: 'Smart Alerts', icon: Bell },
  { id: 'app-fund', label: 'Safety Fund', icon: PiggyBank },
  { id: 'app-credit', label: 'Credit Health', icon: HeartPulse },
  { id: 'app-prefs', label: 'Settings', icon: Settings },
]

export default function AppShell({ route, children }) {
  const { data, logout, toast } = useStore()
  const model = useModel()
  const [open, setOpen] = useState(false)
  const unread = useMemo(() => buildAlerts(data, model).filter((a) => a.sent && !data.alertsRead[a.id]).length, [data, model])
  const initials = data.profile.name.split(' ').map((s) => s[0]).slice(0, 2).join('').toUpperCase()
  const doLogout = () => {
    logout()
    toast('You have been logged out.', 'info')
    go('')
  }
  const item = (n) => {
    const active = route === n.id
    return (
      <button
        key={n.id}
        type="button"
        aria-current={active ? 'page' : undefined}
        onClick={() => { setOpen(false); go(n.id) }}
        className={cx('group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[0.95rem] font-medium transition', active ? 'bg-teal-400 text-navy-950 shadow-sm' : 'text-white/75 hover:bg-white/10 hover:text-white')}
      >
        <n.icon size={19} aria-hidden="true" />
        <span className="flex-1">{n.label}</span>
        {n.id === 'app-alerts' && unread > 0 && <span className={cx('rounded-full px-2 py-0.5 text-xs font-bold', active ? 'bg-navy-900 text-white' : 'bg-teal-400 text-navy-950')}>{unread}</span>}
      </button>
    )
  }
  const side = (
    <div className="flex h-full flex-col bg-navy-900 p-4">
      <div className="mb-6 flex items-center justify-between px-1.5 pt-1">
        <button type="button" onClick={() => go('')} aria-label="PayRhythm home"><Logo dark /></button>
        <button type="button" className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 lg:hidden" aria-label="Close menu" onClick={() => setOpen(false)}><X size={20} /></button>
      </div>
      <nav className="flex-1 space-y-1" aria-label="App">
        {NAV.map(item)}
      </nav>
      <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
        <div className="flex items-center gap-3 px-1.5">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-teal-400 font-display text-sm font-bold text-navy-950">{initials}</span>
          <div className="min-w-0"><p className="truncate text-sm font-semibold text-white">{data.profile.name}</p><p className="truncate text-xs text-white/55">{data.profile.occupation}</p></div>
        </div>
        <button type="button" onClick={doLogout} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[0.95rem] font-medium text-white/75 hover:bg-white/10 hover:text-white">
          <LogOut size={19} aria-hidden="true" /> Logout
        </button>
      </div>
    </div>
  )
  return (
    <div className="min-h-screen bg-paper">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{side}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy-950/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] animate-pop">{side}</div>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-paper-line bg-paper/90 px-4 py-3 backdrop-blur lg:px-8">
          <div className="flex items-center gap-3">
            <button type="button" className="rounded-lg p-2 text-navy-800 hover:bg-white lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu /></button>
            <div className="lg:hidden"><Logo size={28} /></div>
            <p className="hidden text-sm text-ink-soft lg:block">Welcome back, <span className="font-semibold text-navy-800">{data.profile.name.split(' ')[0]}</span></p>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="sky">Sample data</Badge>
            <button type="button" className="relative rounded-xl border border-paper-line bg-white p-2 text-navy-800 hover:bg-slate-50" aria-label={`Alerts, ${unread} unread`} onClick={() => go('app-alerts')}>
              <Bell size={18} />
              {unread > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[0.65rem] font-bold text-white">{unread}</span>}
            </button>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 lg:px-8 lg:py-8" key={route}>{children}</main>
      </div>
    </div>
  )
}
