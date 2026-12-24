import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts'
import { CalendarClock, Gauge, Plus, Sparkles, TrendingUp, Wallet } from 'lucide-react'
import { Badge, Button, Callout, Card, ChartTip, Field, Input, PageHeader, Stat, cx } from '../components/ui'
import { addDays, fmtDate, fmtLong, inr, todayNoon, uid } from '../lib/format'
import { go } from '../lib/router'
import { useModel, useStore } from '../lib/store'

export default function Income() {
  const { data, updateData, toast } = useStore()
  const model = useModel()
  const t0 = todayNoon()
  const hist = data.incomeHistory
  const last12 = hist.slice(-12)
  const avg = last12.reduce((s, h) => s + h.amount, 0) / (last12.length || 1)
  const onTime = last12.filter((h) => h.delay <= 1).length
  const consistency = Math.round((onTime / (last12.length || 1)) * 100)
  const avgDelay = last12.reduce((s, h) => s + h.delay, 0) / (last12.length || 1)
  const nextPay = model.sim.nextPayday
  const dist = model.sim.paydayDist
  const near = dist.filter((d) => Math.abs(d.day - nextPay) <= 1).reduce((s, d) => s + d.share, 0)
  const level = consistency >= 80 ? ['High', 'green'] : consistency >= 60 ? ['Medium', 'amber'] : ['Low', 'red']

  const chart = last12.map((h, i) => ({ i, label: fmtDate(h.date), amount: h.amount, delay: h.delay, avg: Math.round(avg) }))
  const distData = dist.map((d) => ({ day: 'Day ' + d.day, date: fmtDate(addDays(t0, d.day)), pct: Math.round(d.share * 100), main: d.day === nextPay }))

  const [form, setForm] = useState({ date: '', amount: '', source: 'Weekly payout' })
  const [err, setErr] = useState({})
  const set = (k) => (e) => setForm((o) => ({ ...o, [k]: e.target.value }))
  const maxDate = t0.toISOString().slice(0, 10)
  const add = (e) => {
    e.preventDefault()
    const x = {}
    const amt = Number(form.amount)
    if (!form.date) x.date = 'Choose the date you were paid.'
    else if (form.date > maxDate) x.date = 'This date is in the future. Only add money you have received.'
    if (!amt || amt <= 0) x.amount = 'Enter an amount above zero.'
    else if (amt > 500000) x.amount = 'That looks too large. Please check the amount.'
    setErr(x)
    if (Object.keys(x).length) return
    const d = new Date(form.date + 'T12:00:00')
    const prev = hist.length ? new Date(hist[hist.length - 1].date) : null
    const gap = prev ? Math.round((d - prev) / 86400000) : 7
    const delay = Math.max(0, Math.min(5, gap - 7))
    updateData((cur) => ({
      ...cur,
      incomeHistory: [...cur.incomeHistory, { id: uid(), date: d.toISOString(), amount: amt, delay, source: form.source.trim() || 'Payout' }].sort((a, b) => new Date(a.date) - new Date(b.date)),
      finance: { ...cur.finance, balance: cur.finance.balance + amt },
    }))
    toast(`${inr(amt)} added. Your balance and forecast are updated.`)
    setForm({ date: '', amount: '', source: 'Weekly payout' })
  }

  return (
    <div>
      <PageHeader title="My Income" sub="See when your money really arrives, and when PayRhythm expects the next payday." />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Wallet} label="Average income" value={inr(avg)} sub="Per payout, last 12 weeks" />
        <Stat icon={CalendarClock} tone="teal" label="Predicted next payday" value={fmtDate(addDays(t0, nextPay))} sub={`Around day ${nextPay}. A prediction, not confirmed.`} />
        <Stat icon={Gauge} tone={level[1]} label="Income consistency" value={`${level[0]} · ${consistency}%`} sub={`${onTime} of ${last12.length} paydays on time or 1 day late`} />
        <Stat icon={TrendingUp} tone="teal" label="Average delay" value={`${avgDelay.toFixed(1)} days`} sub="How late pay usually comes" />
      </div>

      <Card className="mb-6 border-teal-200 bg-gradient-to-br from-teal-50 to-white">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy-800 text-teal-300"><Sparkles size={21} /></span>
          <div>
            <div className="flex flex-wrap items-center gap-2"><h2 className="font-bold text-navy-800">AI insight</h2><Badge tone="amber">Prediction</Badge></div>
            <p className="mt-1 text-[1.02rem] text-navy-800">
              Based on your previous transactions, your next income is expected around <b>day {nextPay}</b> (about {fmtLong(addDays(t0, nextPay))}). In about {Math.round(near * 100)} out of 100 simulated weeks it arrives within a day of that.
            </p>
            <p className="mt-1.5 text-sm text-ink-soft">
              {avgDelay > 0.8 ? `Your pay is late about ${Math.round((1 - consistency / 100) * 100)}% of the time, by up to ${Math.max(...last12.map((h) => h.delay))} days. PayRhythm plans for those late days.` : 'Your pay is steady, so forecasts are more reliable.'} This insight is written from a template in the prototype.
            </p>
          </div>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="font-bold text-navy-800">Income received, last 12 paydays</h3>
          <p className="text-sm text-ink-soft">Dark bars came late. The dashed line is your average.</p>
          <div className="mt-3 h-64">
            <ResponsiveContainer>
              <BarChart data={chart} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid stroke="#E2E8F2" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={10} interval={0} angle={-35} textAnchor="end" height={48} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={(v) => (v / 1000).toFixed(0) + 'k'} domain={[0, (m) => Math.ceil(m / 1000) * 1000]} />
                <Tooltip cursor={{ fill: 'rgba(11,31,63,.04)' }} content={<ChartTip valFmt={(v, p) => (p.dataKey === 'amount' ? inr(v) : v)} />} />
                <ReferenceLine y={Math.round(avg)} stroke="#0B1F3F" strokeDasharray="5 4" />
                <Bar dataKey="amount" name="Received" radius={[6, 6, 0, 0]}>
                  {chart.map((c, i) => <Cell key={i} fill={c.delay > 0 ? '#0B1F3F' : '#14B09A'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <h3 className="font-bold text-navy-800">How late each payday came</h3>
          <p className="text-sm text-ink-soft">Irregular pay shows up as ups and downs in this line.</p>
          <div className="mt-3 h-64">
            <ResponsiveContainer>
              <LineChart data={chart} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="#E2E8F2" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={10} interval={0} angle={-35} textAnchor="end" height={48} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} allowDecimals={false} domain={[0, 4]} tickFormatter={(v) => v + 'd'} />
                <Tooltip content={<ChartTip valFmt={(v) => v + (v === 1 ? ' day late' : ' days late')} />} />
                <Line type="stepAfter" dataKey="delay" name="Delay" stroke="#14B09A" strokeWidth={3} dot={{ r: 4, fill: '#0B1F3F', strokeWidth: 0 }} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-bold text-navy-800">When will the next payday land?</h3><p className="text-sm text-ink-soft">Share of 1,000 simulated weeks in which the next payout arrives on each day.</p></div><Badge tone="amber">Prediction, not confirmed</Badge></div>
        <div className="mt-3 h-52">
          <ResponsiveContainer>
            <BarChart data={distData} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
              <CartesianGrid stroke="#E2E8F2" vertical={false} />
              <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={(v) => v + '%'} />
              <Tooltip content={<ChartTip valFmt={(v) => v + '% of simulated weeks'} />} cursor={{ fill: 'rgba(11,31,63,.04)' }} />
              <Bar dataKey="pct" name="Chance" radius={[6, 6, 0, 0]}>
                {distData.map((d) => <Cell key={d.day} fill={d.main ? '#14B09A' : '#B9C7DF'} stroke={d.main ? 'none' : 'none'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h3 className="font-bold text-navy-800">Income transactions</h3>
          <div className="mt-3 overflow-x-auto scroll-thin">
            <table className="w-full min-w-[460px] text-sm">
              <thead><tr className="text-left text-xs uppercase tracking-wide text-ink-mute"><th className="py-2 pr-3 font-semibold">Date received</th><th className="py-2 pr-3 font-semibold">Source</th><th className="py-2 pr-3 text-right font-semibold">Amount</th><th className="py-2 pr-3 font-semibold">Days late</th><th className="py-2 font-semibold">Status</th></tr></thead>
              <tbody>
                {[0, 1, 2].map((k) => (
                  <tr key={'p' + k} className="border-t border-dashed border-teal-300 bg-teal-50/50">
                    <td className="py-2.5 pr-3 font-medium">{fmtLong(addDays(t0, nextPay + 7 * k))}</td><td className="pr-3 text-ink-soft">Weekly payout</td>
                    <td className="pr-3 text-right font-semibold">~{inr(data.finance.weeklyIncome)}</td><td className="pr-3 text-ink-mute">-</td><td><Badge tone="amber">Predicted</Badge></td>
                  </tr>
                ))}
                {hist.slice().reverse().map((h) => (
                  <tr key={h.id} className="border-t border-paper-line">
                    <td className="py-2.5 pr-3 font-medium">{fmtLong(h.date)}</td><td className="pr-3 text-ink-soft">{h.source}</td>
                    <td className="pr-3 text-right font-semibold">{inr(h.amount)}</td>
                    <td className="pr-3"><span className={cx('font-semibold', h.delay > 1 ? 'text-red-600' : h.delay ? 'text-amber-600' : 'text-ink-soft')}>{h.delay || 'On time'}</span></td>
                    <td><Badge tone="green">Confirmed</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <h3 className="font-bold text-navy-800">Add income you received</h3>
          <p className="mt-1 text-sm text-ink-soft">Your balance and forecast update right away.</p>
          <form onSubmit={add} noValidate className="mt-4 space-y-3.5">
            <Field label="Date received" htmlFor="in-date" error={err.date}><Input id="in-date" type="date" max={maxDate} value={form.date} onChange={set('date')} invalid={!!err.date} /></Field>
            <Field label="Amount (₹)" htmlFor="in-amt" error={err.amount}><Input id="in-amt" inputMode="numeric" type="number" min="1" value={form.amount} onChange={set('amount')} invalid={!!err.amount} placeholder="4800" /></Field>
            <Field label="Source" htmlFor="in-src"><Input id="in-src" value={form.source} onChange={set('source')} maxLength={40} /></Field>
            <Button type="submit" className="w-full" icon={Plus}>Add income</Button>
          </form>
          <div className="mt-4"><Callout tone="info">Sample data. In the real product, income would be read from your bank records after you give permission.</Callout></div>
        </Card>
      </div>
    </div>
  )
}
