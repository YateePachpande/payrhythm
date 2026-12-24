import { useMemo, useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Calculator, CalendarSync, PiggyBank, Plus, Target, Wallet } from 'lucide-react'
import { Badge, Button, Callout, Card, ChartTip, Field, Input, PageHeader, Progress, Select, Stat, Toggle } from '../components/ui'
import { fmtDate, inr, uid } from '../lib/format'
import { useStore } from '../lib/store'

export default function Fund() {
  const { data, updateData, toast } = useStore()
  const fund = data.fund
  const left = Math.max(0, fund.target - fund.balance)
  const weeksLeft = fund.weekly > 0 ? Math.ceil(left / fund.weekly) : 0

  const [calc, setCalc] = useState({ weekly: String(fund.weekly), target: String(fund.target) })
  const [cErr, setCErr] = useState({})
  const [res, setRes] = useState(null)
  const [ap, setAp] = useState(fund.autopay)
  const [apErr, setApErr] = useState('')

  const runCalc = (e) => {
    e && e.preventDefault()
    const w = Number(calc.weekly), t = Number(calc.target)
    const x = {}
    if (!w || w < 10) x.weekly = 'Enter at least ₹10 a week.'
    else if (w > 20000) x.weekly = 'That is a lot to save each week. Please check the amount.'
    if (!t || t < 100) x.target = 'Enter a target of at least ₹100.'
    setCErr(x)
    if (Object.keys(x).length) return setRes(null)
    const weeks = Math.ceil(t / w)
    const fromNow = Math.max(0, Math.ceil((t - fund.balance) / w))
    setRes({ w, t, weeks, fromNow, total: w * weeks })
  }
  const useCalc = () => {
    updateData((c) => ({ ...c, fund: { ...c.fund, weekly: res.w, target: res.t, autopay: { ...c.fund.autopay, amount: res.w } } }))
    setAp((a) => ({ ...a, amount: res.w }))
    toast('Your weekly saving and target are updated.')
  }
  const deposit = (amount, kind) => {
    if (data.finance.balance < amount) return toast(`Your balance of ${inr(data.finance.balance)} is lower than ${inr(amount)}. Add income first.`, 'warn')
    updateData((c) => ({
      ...c,
      finance: { ...c.finance, balance: c.finance.balance - amount },
      fund: { ...c.fund, balance: c.fund.balance + amount, history: [...c.fund.history, { id: uid(), date: new Date().toISOString(), amount, kind }] },
    }))
    toast(`${inr(amount)} moved to your safety fund (simulated).`)
  }
  const saveAp = () => {
    const a = Number(ap.amount)
    if (!a || a < 10) return setApErr('Enter at least ₹10.')
    setApErr('')
    updateData((c) => ({ ...c, fund: { ...c.fund, weekly: a, autopay: { ...ap, amount: a } } }))
    toast(ap.on ? `AutoPay set: ${inr(a)} every ${ap.weekday} (simulated, no real money moves).` : 'AutoPay switched off.', ap.on ? 'ok' : 'info')
  }

  const series = useMemo(() => {
    let run = 0
    return fund.history.slice().sort((a, b) => new Date(a.date) - new Date(b.date)).map((h) => ({ date: fmtDate(h.date), balance: (run += h.amount) }))
  }, [fund.history])

  return (
    <div>
      <PageHeader title="My Safety Fund" sub="A small cushion for weeks when pay comes late. PayRhythm helps you build it a little at a time." />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={PiggyBank} tone="teal" label="Current balance" value={inr(fund.balance)} sub="Held for you (simulated)" />
        <Stat icon={Target} label="Target" value={inr(fund.target)} sub={left ? `${inr(left)} to go` : 'Target reached'} />
        <Stat icon={Wallet} tone="teal" label="Weekly saving" value={inr(fund.weekly)} sub={left ? `About ${weeksLeft} more weeks` : 'You can keep saving'} />
        <Stat icon={CalendarSync} tone={fund.autopay.on ? 'green' : 'amber'} label="AutoPay" value={fund.autopay.on ? 'On' : 'Off'} sub={fund.autopay.on ? `${inr(fund.autopay.amount)} every ${fund.autopay.weekday}` : 'Set up below'} />
      </div>

      <Card className="mb-5">
        <div className="mb-2 flex items-center justify-between gap-2"><h3 className="font-bold text-navy-800">Progress to your target</h3><span className="font-display font-bold text-teal-600">{Math.min(100, Math.round((fund.balance / fund.target) * 100))}%</span></div>
        <Progress value={fund.balance} max={fund.target} height={16} />
        <div className="mt-2 flex justify-between text-sm text-ink-soft"><span>{inr(fund.balance)} saved</span><span>{inr(fund.target)} goal</span></div>
        <div className="mt-4 flex flex-wrap gap-2"><Button icon={Plus} onClick={() => deposit(fund.weekly, 'Weekly save')}>Add this week’s {inr(fund.weekly)} (simulated)</Button></div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="flex items-center gap-2 font-bold text-navy-800"><Calculator size={18} className="text-teal-600" /> Savings calculator</h3>
          <p className="mt-1 text-sm text-ink-soft">How many weeks will it take? Example: ₹200 saved weekly for 11 weeks is ₹2,200.</p>
          <form onSubmit={runCalc} noValidate className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Weekly saving (₹)" htmlFor="c-w" error={cErr.weekly}><Input id="c-w" type="number" min="10" value={calc.weekly} onChange={(e) => setCalc({ ...calc, weekly: e.target.value })} invalid={!!cErr.weekly} /></Field>
            <Field label="Target fund (₹)" htmlFor="c-t" error={cErr.target}><Input id="c-t" type="number" min="100" value={calc.target} onChange={(e) => setCalc({ ...calc, target: e.target.value })} invalid={!!cErr.target} /></Field>
            <div className="sm:col-span-2"><Button type="submit" variant="dark" className="w-full">Calculate</Button></div>
          </form>
          {res && (
            <div className="mt-4 rounded-xl bg-teal-50 p-4 animate-pop" aria-live="polite">
              <p className="font-display text-lg font-bold text-navy-800">{inr(res.w)} saved weekly for {res.weeks} weeks = {inr(res.total)}</p>
              <p className="mt-1 text-sm text-ink-soft">That reaches your {inr(res.t)} target from zero. Starting from your current {inr(fund.balance)}, you need {res.fromNow} more week{res.fromNow === 1 ? '' : 's'}.</p>
              <Button size="sm" variant="soft" className="mt-3" onClick={useCalc}>Use these numbers</Button>
            </div>
          )}
        </Card>

        <Card>
          <h3 className="flex items-center gap-2 font-bold text-navy-800"><CalendarSync size={18} className="text-teal-600" /> AutoPay setup <Badge tone="sky">Simulated</Badge></h3>
          <p className="mt-1 text-sm text-ink-soft">Move a small amount to your safety fund each week.</p>
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-paper-line p-3.5"><span className="font-semibold text-navy-800">Weekly AutoPay</span><Toggle checked={ap.on} onChange={(v) => setAp({ ...ap, on: v })} label="Weekly AutoPay" /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Amount each week (₹)" htmlFor="ap-a" error={apErr}><Input id="ap-a" type="number" min="10" value={ap.amount} onChange={(e) => setAp({ ...ap, amount: e.target.value })} disabled={!ap.on} invalid={!!apErr} /></Field>
              <Field label="Day of the week" htmlFor="ap-d"><Select id="ap-d" value={ap.weekday} onChange={(e) => setAp({ ...ap, weekday: e.target.value })} disabled={!ap.on}>{['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d) => <option key={d}>{d}</option>)}</Select></Field>
            </div>
            <Button className="w-full" onClick={saveAp}>Save AutoPay</Button>
            <Callout tone="info">This is a demo screen. No real bank account is connected and no money moves.</Callout>
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <h3 className="font-bold text-navy-800">How your fund has grown</h3>
          <div className="mt-3 h-60">
            <ResponsiveContainer>
              <AreaChart data={series} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                <defs><linearGradient id="gfund" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14B09A" stopOpacity=".5" /><stop offset="1" stopColor="#14B09A" stopOpacity=".05" /></linearGradient></defs>
                <CartesianGrid stroke="#E2E8F2" vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={(v) => (v / 1000).toFixed(1) + 'k'} />
                <Tooltip content={<ChartTip valFmt={(v) => inr(v)} />} />
                <Area type="monotone" dataKey="balance" name="Fund balance" stroke="#0E8E7E" strokeWidth={3} fill="url(#gfund)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="lg:col-span-2">
          <h3 className="font-bold text-navy-800">Savings history</h3>
          <ul className="mt-3 max-h-64 divide-y divide-paper-line overflow-auto scroll-thin pr-1">
            {fund.history.slice().reverse().map((h) => (
              <li key={h.id} className="flex items-center justify-between py-2 text-sm">
                <span><span className="font-medium text-navy-800">{h.kind}</span><span className="block text-xs text-ink-mute">{fmtDate(h.date, { day: 'numeric', month: 'short', year: 'numeric' })}</span></span>
                <span className={h.amount < 0 ? 'font-bold text-red-600' : 'font-bold text-teal-700'}>{h.amount < 0 ? '-' : '+'}{inr(Math.abs(h.amount))}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
