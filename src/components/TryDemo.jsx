import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CheckCircle2, XCircle, Handshake, PiggyBank, Ban, SlidersHorizontal, RotateCcw } from 'lucide-react'
import { Badge, Button, Callout, Card, ChartTip, Field, Input, Segmented, cx } from './ui'
import { inr, inrSigned } from '../lib/format'
import { pctText, riskOf, simulate, walk } from '../lib/engine'

const START = { balance: 2000, dailySpend: 200, income: 4800, payday: 7, emi: 3200, dueDay: 5, newDue: 10, fund: 2200 }
const HIST = [0, 0, 1, 0, 2, 0, 0, 1, 0, 0, 3, 0].map((delay) => ({ amount: 4800, delay }))

const SC = {
  without: { label: 'Without PayRhythm', color: '#DC2626', icon: Ban },
  approve: { label: 'Lender approves date change', color: '#14B09A', icon: Handshake },
  reject: { label: 'Lender rejects date change', color: '#2D5AA8', icon: PiggyBank },
}

export default function TryDemo({ id = 'try' }) {
  const [p, setP] = useState(START)
  const [sc, setSc] = useState('without')
  const [edit, setEdit] = useState(false)
  const set = (k) => (e) => setP((o) => ({ ...o, [k]: Math.max(0, Number(e.target.value) || 0) }))

  const runs = useMemo(() => {
    const base = { balance: p.balance, dailySpend: p.dailySpend, income: p.income, payday: p.payday, emi: p.emi, days: 14 }
    const w = {
      without: walk({ ...base, dueDay: p.dueDay, fund: 0 }),
      approve: walk({ ...base, dueDay: Math.max(1, p.newDue), fund: 0 }),
      reject: walk({ ...base, dueDay: p.dueDay, fund: p.fund }),
    }
    const mc = (dueDay, fund) =>
      simulate({ balance: p.balance, dailySpend: p.dailySpend, weeklyIncome: p.income, paydayDay: p.payday, history: HIST, bills: [{ id: 'emi', amount: p.emi, dueDay: Math.max(1, dueDay) }], fund })
    const s = { without: mc(p.dueDay, 0), approve: mc(p.newDue, 0), reject: mc(p.dueDay, p.fund) }
    return { w, s }
  }, [p])

  const dueOf = { without: p.dueDay, approve: p.newDue, reject: p.dueDay }
  const chart = useMemo(() => {
    const out = []
    for (let d = 0; d <= 14; d++) {
      out.push({
        day: d,
        without: runs.w.without.rows[d].balance,
        approve: runs.w.approve.rows[d].balance,
        reject: runs.w.reject.rows[d].balance,
      })
    }
    return out
  }, [runs])

  const cur = runs.w[sc]
  const due = dueOf[sc]
  const row = cur.rows[Math.min(due, 14)]
  const balBefore = (() => {
    // balance just before paying on the due day
    const r = row
    return r.event === 'Paid' ? r.balance + p.emi : r.event === 'Paid with safety fund' ? r.balance + p.emi - r.usedFund : r.balance
  })()
  const gap = p.emi - balBefore
  const fundNeeded = sc === 'reject' ? row.usedFund : 0
  const paid = cur.paid
  const sim = runs.s[sc].bills.emi
  const risk = riskOf(sim.pShort)
  const bars = Object.keys(SC).map((k) => {
    const r = runs.w[k].rows[Math.min(dueOf[k], 14)]
    const before = r.event === 'Paid' ? r.balance + p.emi - r.usedFund : r.event === 'Paid with safety fund' ? r.balance + p.emi - r.usedFund : r.balance
    return { name: k === 'without' ? 'Without PayRhythm' : k === 'approve' ? 'Date approved' : 'Date rejected', cash: Math.max(0, before), fund: k === 'reject' ? p.fund : 0, key: k }
  })

  const story = {
    without: `On day ${p.dueDay}, Ravi has about ${inr(balBefore)}. His EMI is ${inr(p.emi)}. He is ${inr(Math.max(0, gap))} short, so the payment is missed. That means a late fee and a mark on his credit record.`,
    approve: `PayRhythm warns Ravi early and helps him ask the lender to move the date to day ${p.newDue}. On day ${p.payday} he receives ${inr(p.income)}. On day ${p.newDue} he has ${inr(balBefore)}, so he pays the ${inr(p.emi)} EMI on time. The lender decides, so this is not guaranteed.`,
    reject: `If the lender says no, Ravi uses his safety fund. His ${inr(balBefore)} plus ${inr(fundNeeded)} from the fund covers the ${inr(p.emi)} EMI on day ${p.dueDay}, so the payment is on time.`,
  }[sc]

  const Icon = SC[sc].icon
  return (
    <section id={id} className="scroll-mt-20">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-2xl">
          <Badge tone="teal">Try PayRhythm</Badge>
          <h2 className="mt-3 text-3xl font-bold text-navy-800">Meet Ravi, a delivery rider</h2>
          <p className="mt-2 text-ink-soft">
            Ravi starts with {inr(p.balance)}, spends {inr(p.dailySpend)} a day and is paid {inr(p.income)} every week on day {p.payday}. His bike loan EMI of {inr(p.emi)} is due on day {p.dueDay}, before payday. Pick a scenario to see what changes.
          </p>
        </div>
        <Button variant="ghost" size="sm" icon={SlidersHorizontal} onClick={() => setEdit(!edit)} aria-expanded={edit}>
          {edit ? 'Hide' : 'Change'} Ravi’s numbers
        </Button>
      </div>

      {edit && (
        <Card className="mb-5 animate-pop">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Starting balance (₹)" htmlFor="t-bal"><Input id="t-bal" type="number" min="0" value={p.balance} onChange={set('balance')} /></Field>
            <Field label="Daily spending (₹)" htmlFor="t-sp"><Input id="t-sp" type="number" min="0" value={p.dailySpend} onChange={set('dailySpend')} /></Field>
            <Field label="Weekly income (₹)" htmlFor="t-inc"><Input id="t-inc" type="number" min="0" value={p.income} onChange={set('income')} /></Field>
            <Field label="Payday (day)" htmlFor="t-pd"><Input id="t-pd" type="number" min="1" max="14" value={p.payday} onChange={set('payday')} /></Field>
            <Field label="EMI amount (₹)" htmlFor="t-emi"><Input id="t-emi" type="number" min="0" value={p.emi} onChange={set('emi')} /></Field>
            <Field label="EMI due day" htmlFor="t-due"><Input id="t-due" type="number" min="1" max="14" value={p.dueDay} onChange={set('dueDay')} /></Field>
            <Field label="Date the lender may accept" htmlFor="t-nd"><Input id="t-nd" type="number" min="1" max="14" value={p.newDue} onChange={set('newDue')} /></Field>
            <Field label="Safety fund (₹)" htmlFor="t-fund"><Input id="t-fund" type="number" min="0" value={p.fund} onChange={set('fund')} /></Field>
          </div>
          <div className="mt-4"><Button variant="soft" size="sm" icon={RotateCcw} onClick={() => setP(START)}>Reset to the presentation example</Button></div>
        </Card>
      )}

      <div className="mb-5 overflow-x-auto scroll-thin">
        <Segmented
          label="Scenario"
          value={sc}
          onChange={setSc}
          options={[{ id: 'without', label: 'Without PayRhythm' }, { id: 'approve', label: 'Lender approves date change' }, { id: 'reject', label: 'Lender rejects date change' }]}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-navy-800">Ravi’s balance, day by day</h3>
            <Badge tone="slate">{sc === 'approve' ? `Due date moved to day ${p.newDue}` : `Bill due on day ${p.dueDay}`}</Badge>
          </div>
          <div className="mt-3 h-72">
            <ResponsiveContainer>
              <LineChart data={chart} margin={{ top: 12, right: 12, left: -8, bottom: 0 }}>
                <CartesianGrid stroke="#E2E8F2" vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} tickFormatter={(d) => (d === 0 ? 'Today' : 'D' + d)} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={(v) => (v / 1000).toFixed(0) + 'k'} />
                <Tooltip content={<ChartTip labelFmt={(d) => (d === 0 ? 'Today' : 'Day ' + d)} valFmt={(v) => inrSigned(v)} />} />
                <Legend verticalAlign="bottom" height={28} iconType="circle" />
                <ReferenceLine y={0} stroke="#94A3B8" />
                {Object.keys(SC).map((k) => (
                  <Line key={k} type="monotone" dataKey={k} name={SC[k].label} stroke={SC[k].color} strokeWidth={k === sc ? 3.5 : 1.6} strokeOpacity={k === sc ? 1 : 0.35} dot={false} isAnimationActive={false} />
                ))}
                <ReferenceDot x={due} y={balBefore} r={7} fill={paid ? '#16A34A' : '#DC2626'} stroke="#fff" strokeWidth={2} />
                <ReferenceLine x={p.payday} stroke="#14B09A" strokeDasharray="4 4" label={{ value: 'Payday', fill: '#0E8E7E', fontSize: 11, position: 'insideTopRight' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-1 text-xs text-ink-mute">The dot marks the due day, just before the EMI is paid. Green means the payment is made. Red means it is missed.</p>
        </Card>

        <div className="flex flex-col gap-5 lg:col-span-2">
          <Card className={cx('border-2', paid ? 'border-green-300' : 'border-red-300')}>
            <div className="flex items-start gap-3">
              <span className={cx('grid h-11 w-11 shrink-0 place-items-center rounded-xl', paid ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>
                {paid ? <CheckCircle2 size={24} /> : <XCircle size={24} />}
              </span>
              <div>
                <p className="text-sm font-medium text-ink-mute">Payment status</p>
                <p className="font-display text-2xl font-bold text-navy-800">{paid ? 'EMI paid on time' : 'EMI missed'}</p>
              </div>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-slate-50 p-3"><dt className="text-ink-mute">Due day</dt><dd className="mt-0.5 text-lg font-bold text-navy-800">Day {due}</dd></div>
              <div className="rounded-xl bg-slate-50 p-3"><dt className="text-ink-mute">EMI</dt><dd className="mt-0.5 text-lg font-bold text-navy-800">{inr(p.emi)}</dd></div>
              <div className="rounded-xl bg-slate-50 p-3"><dt className="text-ink-mute">Balance that day</dt><dd className="mt-0.5 text-lg font-bold text-navy-800">{inr(balBefore)}</dd></div>
              <div className={cx('rounded-xl p-3', paid ? 'bg-green-50' : 'bg-red-50')}>
                <dt className="text-ink-mute">{paid ? 'Left after paying' : 'Shortfall'}</dt>
                <dd className={cx('mt-0.5 text-lg font-bold', paid ? 'text-green-700' : 'text-red-700')}>{paid ? inr(row.balance) : inr(gap)}</dd>
              </div>
            </dl>
          </Card>
          <Card className="bg-navy-800 text-white">
            <div className="mb-2 flex items-center gap-2 text-teal-300"><Icon size={18} /><span className="text-sm font-semibold">{SC[sc].label}</span></div>
            <p className="text-[0.95rem] leading-relaxed text-white/90">{story}</p>
            {sc === 'approve' && <p className="mt-3 inline-block rounded-lg bg-amber-300/20 px-2.5 py-1 text-xs font-semibold text-amber-200">Approval depends on the lender</p>}
          </Card>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="text-lg font-bold text-navy-800">Money Ravi has when the EMI is due</h3>
          <p className="text-sm text-ink-soft">Compared with the {inr(p.emi)} he needs.</p>
          <div className="mt-3 h-56">
            <ResponsiveContainer>
              <BarChart data={bars} margin={{ top: 10, right: 8, left: -8, bottom: 0 }}>
                <CartesianGrid stroke="#E2E8F2" vertical={false} />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={(v) => (v / 1000).toFixed(0) + 'k'} />
                <Tooltip content={<ChartTip valFmt={(v) => inr(v)} />} />
                <ReferenceLine y={p.emi} stroke="#DC2626" strokeDasharray="5 4" label={{ value: `EMI ${inr(p.emi)}`, position: 'insideTopRight', fill: '#B91C1C', fontSize: 11 }} />
                <Bar dataKey="cash" name="Cash in account" stackId="a" radius={[0, 0, 0, 0]}>
                  {bars.map((b) => <Cell key={b.key} fill={b.key === sc ? '#0B1F3F' : '#9DB0CF'} />)}
                </Bar>
                <Bar dataKey="fund" name="Safety fund" stackId="a" fill="#14B09A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <h3 className="text-lg font-bold text-navy-800">What the simulation says</h3>
          <p className="text-sm text-ink-soft">Real life is not exact. Spending and pay days change, so PayRhythm tries about 1,000 possible weeks.</p>
          <div className="mt-4 space-y-3">
            {Object.keys(SC).map((k) => {
              const b = runs.s[k].bills.emi
              const r = riskOf(b.pShort)
              return (
                <div key={k} className={cx('rounded-xl border p-3', k === sc ? 'border-teal-300 bg-teal-50/60' : 'border-paper-line')}>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-semibold text-navy-800">{SC[k].label}</span>
                    <span className="font-bold" style={{ color: r.color }}>{pctText(b.pShort)} chance of a miss</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full transition-all duration-700" style={{ width: Math.max(2, b.pShort * 100) + '%', background: r.color }} /></div>
                </div>
              )
            })}
          </div>
          {runs.s.reject.bills.emi.recFund > p.fund && (
            <div className="mt-4"><Callout tone="warn" title="A small reality check">
              In the simple example the {inr(p.fund)} fund just covers the EMI. With real-life swings in daily spending, a fund of about {inr(runs.s.reject.bills.emi.recFund)} covers 9 out of 10 weeks.
            </Callout></div>
          )}
          <p className="mt-3 text-xs text-ink-mute">Simulated with sample data. Risk for the selected scenario: <span className="font-semibold" style={{ color: risk.color }}>{risk.label}</span>.</p>
        </Card>
      </div>
    </section>
  )
}
