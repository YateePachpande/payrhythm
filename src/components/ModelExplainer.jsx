import { useMemo, useState } from 'react'
import { Area, ComposedChart, CartesianGrid, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Brain, Dices, FileText, Languages, MessageSquareText, Shuffle, Sigma } from 'lucide-react'
import { Badge, Button, Card, ChartTip, Segmented, cx } from './ui'
import { inr, inrSigned } from '../lib/format'
import { pctText, riskOf, simulate } from '../lib/engine'

const HIST = [0, 0, 1, 0, 2, 0, 0, 1, 0, 0, 3, 0].map((delay) => ({ amount: 4800, delay }))

export default function ModelExplainer() {
  const [seed, setSeed] = useState(2024)
  const [fund, setFund] = useState(0)
  const sim = useMemo(
    () => simulate({ balance: 2000, dailySpend: 200, weeklyIncome: 4800, paydayDay: 7, history: HIST, bills: [{ id: 'emi', amount: 3200, dueDay: 5 }], fund, seed }),
    [seed, fund],
  )
  const b = sim.bills.emi
  const risk = riskOf(fund ? b.pShort : b.pNoFund)
  const p = fund ? b.pShort : b.pNoFund
  const data = useMemo(
    () =>
      sim.bands.slice(0, 15).map((x) => {
        const row = { day: x.day, p50: Math.round(x.p50), band: [Math.round(x.p10), Math.round(x.p90)] }
        sim.sample.forEach((path, i) => (row['s' + i] = Math.round(path[x.day])))
        return row
      }),
    [sim],
  )
  return (
    <section id="model" className="scroll-mt-20">
      <div className="max-w-2xl">
        <Badge tone="teal">The hybrid model</Badge>
        <h2 className="mt-3 text-3xl font-bold text-navy-800">How PayRhythm predicts your payments</h2>
        <p className="mt-2 text-ink-soft">Two parts work together. A statistics model does the counting. AI does the explaining.</p>
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <Card>
          <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-navy-800 text-teal-300"><Sigma size={22} /></span><h3 className="text-lg font-bold text-navy-800">Part 1: Monte Carlo simulation</h3></div>
          <ol className="mt-4 space-y-3 text-[0.95rem] text-ink-soft">
            <li className="flex gap-3"><span className="font-display font-bold text-teal-600">1</span><span>It learns from your <b className="text-navy-800">past income and spending</b>: how much you are paid, how late it can be, and what you spend each day.</span></li>
            <li className="flex gap-3"><span className="font-display font-bold text-teal-600">2</span><span>It builds about <b className="text-navy-800">1,000 possible versions</b> of the coming weeks, each a little different.</span></li>
            <li className="flex gap-3"><span className="font-display font-bold text-teal-600">3</span><span>It counts how often your balance is <b className="text-navy-800">too low on a bill’s due day</b>. That share is your chance of a shortfall.</span></li>
          </ol>
        </Card>
        <Card>
          <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-teal-50 text-teal-600"><Brain size={22} /></span><h3 className="text-lg font-bold text-navy-800">Part 2: AI helper</h3></div>
          <ul className="mt-4 space-y-3 text-[0.95rem] text-ink-soft">
            <li className="flex gap-3"><FileText size={19} className="mt-0.5 shrink-0 text-teal-600" /><span>Reads bank and credit records and sorts them, so pay is told apart from refunds and own transfers.</span></li>
            <li className="flex gap-3"><MessageSquareText size={19} className="mt-0.5 shrink-0 text-teal-600" /><span>Writes alerts, advice and letters to lenders in simple words.</span></li>
            <li className="flex gap-3"><Languages size={19} className="mt-0.5 shrink-0 text-teal-600" /><span>Speaks your language, by app, WhatsApp, SMS or voice call.</span></li>
          </ul>
          <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">In this prototype the AI part is shown with templates. No trained AI model or bank link exists yet.</p>
        </Card>
      </div>

      <Card className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-navy-800">See it run: Ravi’s EMI on day 5</h3>
            <p className="text-sm text-ink-soft">Each thin line is one possible future. The shaded band holds 8 out of 10 of them. This is a live simulation.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Segmented label="Safety fund" value={String(fund)} onChange={(v) => setFund(Number(v))} options={[{ id: '0', label: 'No safety fund' }, { id: '2400', label: '₹2,400 fund' }]} />
            <Button variant="dark" size="sm" icon={Shuffle} onClick={() => setSeed((s) => s + 17)}>Run 1,000 new weeks</Button>
          </div>
        </div>
        <div className="mt-4 grid gap-5 lg:grid-cols-3">
          <div className="h-72 lg:col-span-2">
            <ResponsiveContainer>
              <ComposedChart data={data} margin={{ top: 10, right: 10, left: -8, bottom: 0 }}>
                <CartesianGrid stroke="#E2E8F2" vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} tickFormatter={(d) => (d === 0 ? 'Today' : 'D' + d)} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={(v) => (v / 1000).toFixed(0) + 'k'} />
                <Tooltip content={<ChartTip labelFmt={(d) => 'Day ' + d} valFmt={(v) => (Array.isArray(v) ? inrSigned(v[0]) + ' to ' + inrSigned(v[1]) : inrSigned(v))} />} />
                <Area type="monotone" dataKey="band" name="Middle 8 of 10 futures" stroke="none" fill="#5EDCC6" fillOpacity={0.3} isAnimationActive={false} />
                {sim.sample.map((_, i) => <Line key={i} type="monotone" dataKey={'s' + i} stroke="#2D5AA8" strokeOpacity={0.18} strokeWidth={1} dot={false} isAnimationActive={false} legendType="none" tooltipType="none" />)}
                <Line type="monotone" dataKey="p50" name="Middle case" stroke="#0B1F3F" strokeWidth={3} dot={false} isAnimationActive={false} />
                <ReferenceLine y={3200} stroke="#DC2626" strokeDasharray="6 4" label={{ value: 'EMI ₹3,200', fill: '#B91C1C', fontSize: 11, position: 'insideTopRight' }} />
                <ReferenceLine x={5} stroke="#0B1F3F" strokeDasharray="2 3" label={{ value: 'Due', fill: '#0B1F3F', fontSize: 11, position: 'insideTopLeft' }} />
                <ReferenceLine y={0} stroke="#94A3B8" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="grid content-start gap-3">
            {[
              ['Chance of a shortfall', pctText(p), risk.color],
              ['Predicted balance on day 5', inrSigned(b.medBal), '#0B1F3F'],
              ['Expected income, next 14 days', inr(sim.expectedIncome14), '#0B1F3F'],
            ].map(([l, v, c]) => (
              <div key={l} className="rounded-xl border border-paper-line p-3.5">
                <p className="text-xs font-medium text-ink-mute">{l}</p>
                <p className="font-display text-2xl font-bold" style={{ color: c }}>{v}</p>
              </div>
            ))}
            <div className="rounded-xl p-3.5" style={{ background: risk.soft }}>
              <p className="text-xs font-medium text-ink-soft">Risk category</p>
              <p className="font-display text-xl font-bold" style={{ color: risk.text }}>{risk.label}</p>
            </div>
          </div>
        </div>
        <p className="mt-3 flex items-center gap-2 text-xs text-ink-mute"><Dices size={14} /> {sim.n.toLocaleString('en-IN')} simulated weeks, using sample data. This is a prototype, not tested on real users.</p>
      </Card>
    </section>
  )
}
