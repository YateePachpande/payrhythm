import { useMemo } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowRight, CalendarDays, HeartPulse, PiggyBank, ShieldAlert, ShieldCheck, ShieldQuestion, TrendingUp, Wallet } from 'lucide-react'
import { Badge, Button, Card, ChartTip, PageHeader, RiskBadge, Stat, cx } from '../components/ui'
import { addDays, fmtDate, fmtLong, inr, inrSigned, todayNoon } from '../lib/format'
import { RISK, pctText, riskOf } from '../lib/engine'
import { go } from '../lib/router'
import { useModel, useStore } from '../lib/store'

export function overallStatus(model, fund) {
  const rows = model.open
    .map((b) => ({ b, v: model.sim.bills[b.id] }))
    .filter((x) => x.v)
    .sort((a, b) => b.v.pNoFund - a.v.pNoFund)
  const worst = rows[0]
  if (!worst) return { risk: RISK.safe, worst: null, rows, covered: true }
  const risk = riskOf(worst.v.pNoFund)
  const covered = risk.key !== 'safe' && worst.v.pShort < 0.15
  return { risk, worst, rows, covered }
}

export default function Dashboard() {
  const { data } = useStore()
  const model = useModel()
  const t0 = todayNoon()
  const st = useMemo(() => overallStatus(model, data.fund.balance), [model, data.fund.balance])
  const { sim, open } = model
  const f = data.finance
  const nextPay = sim.nextPayday
  const upcoming = open.slice().sort((a, b) => a.dueDay - b.dueDay)
  const dueTotal = upcoming.filter((b) => b.dueDay <= 14).reduce((s, b) => s + b.amount, 0)

  // Income versus expenses, week by week (middle case for income, planned spending and bills)
  const weekly = useMemo(() => {
    const rows = []
    for (let w = 0; w < 4; w++) {
      const from = w * 7 + 1
      const to = w * 7 + 7
      const income = f.weeklyIncome * (from <= nextPay + 7 * 3 ? 1 : 0)
      const paydays = [0, 1, 2, 3, 4].filter((k) => nextPay + 7 * k >= from && nextPay + 7 * k <= to).length
      const bills = open.filter((b) => b.dueDay >= from && b.dueDay <= to).reduce((s, b) => s + b.amount, 0)
      rows.push({ name: `Week ${w + 1}`, Income: Math.round(f.weeklyIncome * paydays), Spending: Math.round(f.dailySpend * 7), Bills: bills })
    }
    return rows
  }, [open, f, nextPay])

  const cash = useMemo(() => sim.bands.slice(0, 31).map((b) => ({ day: b.day, band: [Math.round(b.p10), Math.round(b.p90)], mid: Math.round(b.p50) })), [sim])

  const cal = useMemo(() => {
    const first = t0
    const lead = (first.getDay() + 6) % 7 // Monday first
    const cells = []
    for (let i = 0; i < lead; i++) cells.push(null)
    for (let d = 0; d <= 34; d++) {
      const date = addDays(t0, d)
      const bills = open.filter((b) => b.dueDay === d)
      const pays = [0, 1, 2, 3, 4].map((k) => nextPay + 7 * k).includes(d) && d > 0
      cells.push({ d, date, bills, pays })
    }
    return cells
  }, [open, nextPay])

  const heroTone = st.risk.key === 'safe' ? 'from-green-600 to-teal-600' : st.risk.key === 'caution' ? 'from-amber-500 to-orange-600' : 'from-red-600 to-rose-700'
  const HeroIcon = st.risk.key === 'safe' ? ShieldCheck : st.risk.key === 'caution' ? ShieldQuestion : ShieldAlert
  const w = st.worst

  return (
    <div>
      <PageHeader title={`Hello, ${data.profile.name.split(' ')[0]}`} sub="Here is how your money looks against your upcoming bills.">
        <Button variant="dark" size="sm" icon={ArrowRight} onClick={() => go('app-planner')}>Open payment planner</Button>
      </PageHeader>

      {/* Safe or at risk, at a glance */}
      <section className={cx('mb-6 overflow-hidden rounded-3xl bg-gradient-to-br p-6 text-white shadow-card animate-rise sm:p-7', heroTone)} aria-label="Payment risk status">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="flex max-w-2xl items-start gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/20"><HeroIcon size={30} /></span>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-white/80">Payment risk status</p>
              <h2 className="mt-0.5 text-2xl font-bold sm:text-3xl">{st.risk.key === 'safe' ? 'You are safe for now' : st.risk.key === 'caution' ? 'You may be short for a bill' : 'You are at risk of missing a payment'}</h2>
              {w ? (
                <p className="mt-2 text-white/90">
                  {st.risk.key === 'safe'
                    ? `Your forecast shows enough money for every bill in the next 30 days.`
                    : `Your ${w.b.name} of ${inr(w.b.amount)} is due on day ${w.b.dueDay} (${fmtDate(addDays(t0, w.b.dueDay))}). You may be short by about ${inr(Math.round(w.v.gap / 10) * 10)}. The chance is ${pctText(w.v.pNoFund)}.`}
                  {st.covered && <span className="mt-1 block text-white">Good news: your safety fund of {inr(data.fund.balance)} would cover this in about {pctText(1 - w.v.pShort)} of the simulated weeks.</span>}
                  {!st.covered && st.risk.key !== 'safe' && w.v.recFund > data.fund.balance && <span className="mt-1 block text-white">A safety fund of about {inr(w.v.recFund)} would cover 9 in 10 cases. You have {inr(data.fund.balance)}.</span>}
                </p>
              ) : <p className="mt-2 text-white/90">You have no unpaid bills right now.</p>}
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="light" size="sm" onClick={() => go('app-payments')}>See all bills</Button>
            {st.risk.key !== 'safe' && <Button size="sm" className="!bg-white !text-navy-900 hover:!bg-teal-50" onClick={() => go('app-planner')}>View recommendation</Button>}
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat icon={Wallet} label="Available balance" value={inr(f.balance)} sub="In your account today" />
        <Stat icon={TrendingUp} tone="teal" label="Expected upcoming income" value={inr(f.weeklyIncome)} sub={`Next payday around day ${nextPay} (${fmtDate(addDays(t0, nextPay))}). Predicted, not confirmed.`} />
        <Stat icon={CalendarDays} tone={upcoming.some((b) => b.dueDay <= 14) ? 'amber' : 'green'} label="Upcoming bills" value={inr(dueTotal)} sub={`${upcoming.filter((b) => b.dueDay <= 14).length} bills in the next 14 days`} />
        <Stat icon={PiggyBank} tone="teal" label="Safety fund" value={inr(data.fund.balance)} sub={`${Math.round((data.fund.balance / data.fund.target) * 100)}% of your ${inr(data.fund.target)} target`} />
        <Stat icon={ShieldAlert} tone={st.risk.key === 'safe' ? 'green' : st.risk.key === 'caution' ? 'amber' : 'red'} label="Payment risk" value={st.risk.short} sub={w ? `Worst: ${w.b.name}, ${pctText(w.v.pNoFund)} chance of a shortfall` : 'No unpaid bills'} />
        <Stat icon={HeartPulse} tone="green" label="Credit score" value={data.credit.score} sub="Sample or demo data, not a real score">
          <div className="mt-3"><Badge tone="sky">Sample data</Badge></div>
        </Stat>
      </div>

      <h2 className="mb-3 mt-9 text-xl font-bold text-navy-800">Your financial overview</h2>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="font-bold text-navy-800">Income versus expenses</h3>
          <p className="text-sm text-ink-soft">The next four weeks. Expected income against spending and bills.</p>
          <div className="mt-3 h-64">
            <ResponsiveContainer>
              <BarChart data={weekly} margin={{ top: 8, right: 8, left: -10, bottom: 0 }} barGap={3}>
                <CartesianGrid stroke="#E2E8F2" vertical={false} />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={(v) => (v / 1000).toFixed(0) + 'k'} />
                <Tooltip content={<ChartTip valFmt={(v) => inr(v)} />} cursor={{ fill: 'rgba(11,31,63,.04)' }} />
                <Legend iconType="circle" height={26} />
                <Bar dataKey="Income" fill="#14B09A" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Spending" fill="#9DB0CF" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Bills" fill="#0B1F3F" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <h3 className="font-bold text-navy-800">Monthly cash flow</h3>
          <p className="text-sm text-ink-soft">Your balance over 30 days from 1,000 simulated weeks. The band holds 8 out of 10.</p>
          <div className="mt-3 h-64">
            <ResponsiveContainer>
              <ComposedChart data={cash} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                <defs><linearGradient id="gband" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5EDCC6" stopOpacity=".5" /><stop offset="1" stopColor="#5EDCC6" stopOpacity=".12" /></linearGradient></defs>
                <CartesianGrid stroke="#E2E8F2" vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} tickFormatter={(d) => (d === 0 ? 'Today' : d % 5 === 0 ? 'D' + d : '')} interval={0} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={(v) => (v / 1000).toFixed(0) + 'k'} />
                <Tooltip content={<ChartTip labelFmt={(d) => 'Day ' + d + ' · ' + fmtDate(addDays(t0, d))} valFmt={(v) => (Array.isArray(v) ? inrSigned(v[0]) + ' to ' + inrSigned(v[1]) : inrSigned(v))} />} />
                <ReferenceLine y={0} stroke="#DC2626" strokeDasharray="4 4" />
                {upcoming.filter((b) => b.dueDay <= 30).map((b) => <ReferenceLine key={b.id} x={b.dueDay} stroke="#0B1F3F" strokeOpacity={0.25} strokeDasharray="2 3" />)}
                <Area type="monotone" dataKey="band" name="Likely range" stroke="none" fill="url(#gband)" isAnimationActive={false} />
                <Line type="monotone" dataKey="mid" name="Middle case" stroke="#0B1F3F" strokeWidth={3} dot={false} isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-ink-mute">Dotted lines mark bill due days. Below the red line means a shortfall.</p>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <h3 className="font-bold text-navy-800">Upcoming payment timeline</h3>
          <ol className="mt-4 space-y-0">
            {upcoming.slice(0, 6).map((b, i) => {
              const v = sim.bills[b.id]
              const r = riskOf(v.pNoFund)
              return (
                <li key={b.id} className="relative flex gap-3 pb-5 last:pb-0">
                  {i < Math.min(upcoming.length, 6) - 1 && <span className="absolute left-[15px] top-8 h-[calc(100%-1.5rem)] w-0.5 bg-slate-200" />}
                  <span className="z-10 mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold text-white" style={{ background: r.color }}>{b.dueDay}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2"><p className="font-semibold text-navy-800">{b.name}</p><p className="font-bold text-navy-800">{inr(b.amount)}</p></div>
                    <p className="text-sm text-ink-soft">{fmtLong(addDays(t0, b.dueDay))} · <span style={{ color: r.text }} className="font-semibold">{r.label}</span></p>
                  </div>
                </li>
              )
            })}
            {!upcoming.length && <p className="text-sm text-ink-soft">No unpaid bills. Nice work.</p>}
          </ol>
        </Card>
        <Card className="lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><h3 className="font-bold text-navy-800">Bill payment calendar</h3><p className="text-sm text-ink-soft">Next 5 weeks. Money in is predicted, not confirmed.</p></div>
            <div className="flex flex-wrap gap-3 text-xs text-ink-soft">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-teal-400" />Predicted pay</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-red-500" />Bill</span>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[0.7rem] font-semibold uppercase tracking-wide text-ink-mute">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d}>{d}</div>)}</div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {cal.map((c, i) =>
              c === null ? <div key={'e' + i} /> : (
                <div key={c.d} className={cx('min-h-[56px] rounded-lg border p-1 text-left sm:min-h-[64px]', c.d === 0 ? 'border-navy-800 bg-navy-800/5' : 'border-paper-line', c.pays && 'bg-teal-50')}>
                  <p className={cx('text-xs font-semibold', c.d === 0 ? 'text-navy-800' : 'text-ink-soft')}>{c.date.getDate()}{c.d === 0 ? ' ·' : ''}</p>
                  {c.d === 0 && <p className="text-[0.6rem] font-bold text-navy-800">TODAY</p>}
                  {c.pays && <p className="mt-0.5 truncate rounded bg-teal-400 px-1 text-[0.6rem] font-bold text-navy-950">PAY</p>}
                  {c.bills.map((b) => { const r = riskOf(sim.bills[b.id].pNoFund); return <p key={b.id} className="mt-0.5 truncate rounded px-1 text-[0.6rem] font-bold text-white" style={{ background: r.color }} title={b.name}>{b.name.split(' ')[0]}</p> })}
                </div>
              ),
            )}
          </div>
        </Card>
      </div>

      <Card className="mt-5">
        <h3 className="font-bold text-navy-800">Predicted income dates</h3>
        <p className="text-sm text-ink-soft">Based on your last 12 paydays. These are predictions, not confirmed income.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {[0, 1, 2, 3].map((k) => {
            const d = nextPay + 7 * k
            return (
              <div key={k} className="rounded-2xl border border-dashed border-teal-400 bg-teal-50/60 px-4 py-3">
                <p className="text-xs font-semibold text-teal-700">Predicted</p>
                <p className="font-display text-lg font-bold text-navy-800">{fmtLong(addDays(t0, d))}</p>
                <p className="text-sm text-ink-soft">About {inr(f.weeklyIncome)} · day {d}</p>
              </div>
            )
          })}
          <Button variant="soft" className="self-center" onClick={() => go('app-income')}>See income details</Button>
        </div>
      </Card>
    </div>
  )
}
