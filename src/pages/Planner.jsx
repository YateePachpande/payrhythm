import { useEffect, useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CalendarClock, ClipboardCopy, FileText, Handshake, ListOrdered, PiggyBank, Sparkles, Wand2 } from 'lucide-react'
import { Badge, Button, Callout, Card, ChartTip, Modal, PageHeader, RiskBadge, Select, Toggle, cx } from '../components/ui'
import { addDays, fmtLong, inr, todayNoon } from '../lib/format'
import { pctText, priorityOrder, riskOf, simulate } from '../lib/engine'
import { lenderLetter } from '../lib/text'
import { go } from '../lib/router'
import { useModel, useStore } from '../lib/store'

function run(data, model, billId, patch) {
  const f = data.finance
  const bills = model.open.map((b) => (b.id === billId ? { ...b, ...(patch.dueDay ? { dueDay: patch.dueDay } : {}) } : b))
  const sim = simulate({
    balance: f.balance, dailySpend: f.dailySpend, weeklyIncome: f.weeklyIncome, paydayDay: f.paydayDay,
    history: data.incomeHistory.slice(-12).map((h) => ({ amount: h.amount, delay: h.delay })),
    bills, fund: patch.fund ?? 0,
  })
  return sim.bills[billId]
}

export default function Planner() {
  const { data, updateData, toast } = useStore()
  const model = useModel()
  const t0 = todayNoon()
  const open = model.open.slice().sort((a, b) => a.dueDay - b.dueDay)
  const worst = open.slice().sort((a, b) => model.sim.bills[b.id].pNoFund - model.sim.bills[a.id].pNoFund)[0]
  const [billId, setBillId] = useState(data.plannerBill && open.find((b) => b.id === data.plannerBill) ? data.plannerBill : worst ? worst.id : '')
  const [plan, setPlan] = useState(null)
  const [busy, setBusy] = useState(false)
  const [letter, setLetter] = useState(false)
  const [withFund, setWithFund] = useState(false)

  useEffect(() => { setPlan(null) }, [billId])
  const bill = open.find((b) => b.id === billId)
  const v = bill ? model.sim.bills[bill.id] : null

  const generate = () => {
    if (!bill) return
    setBusy(true)
    setTimeout(() => {
      const nextPay = model.sim.nextPayday
      const suggested = bill.dueDay > nextPay + 1 ? bill.dueDay : nextPay + 3
      const needMove = suggested !== bill.dueDay
      const move = needMove ? run(data, model, bill.id, { dueDay: suggested }) : v
      const fundRun = run(data, model, bill.id, { fund: data.fund.balance })
      setPlan({ suggested, needMove, move, fundRun, at: new Date() })
      setBusy(false)
      updateData({ plannerBill: bill.id })
      toast('Your payment plan is ready.')
    }, 750)
  }

  const money = data.finance.balance + (withFund ? data.fund.balance : 0)
  const prio = useMemo(() => priorityOrder(open.filter((b) => b.dueDay <= 20), money), [open, money])
  const copyPlan = () => {
    if (!plan) return
    const txt = `PayRhythm plan for ${bill.name} (${inr(bill.amount)}, due day ${bill.dueDay}):\n1. Ask the lender to move the due date to day ${plan.suggested}. The lender decides.\n2. If the lender says no, use your safety fund of ${inr(data.fund.balance)}.\n3. If money is short, pay in this order: ${prio.rows.filter((r) => r.ok).map((r) => r.bill.name).join(', ')}.`
    try { navigator.clipboard.writeText(txt).then(() => toast('Plan copied.'), () => toast('Could not copy. Please select the text.', 'warn')) } catch (e) { toast('Could not copy. Please select the text.', 'warn') }
  }
  const letterText = bill && plan ? lenderLetter({ name: data.profile.name, bill, newDay: plan.suggested, newDate: fmtLong(addDays(t0, plan.suggested)) + ` (day ${plan.suggested})`, payday: data.finance.paydayDay }) : ''
  const copyLetter = () => { try { navigator.clipboard.writeText(letterText).then(() => toast('Letter copied.'), () => toast('Could not copy. Please select the text.', 'warn')) } catch (e) { toast('Could not copy. Please select the text.', 'warn') } }
  const saveWeekly = () => {
    const need = Math.max(0, v.recFund - data.fund.balance)
    const wk = Math.max(50, Math.ceil(need / 8 / 50) * 50)
    updateData((c) => ({ ...c, fund: { ...c.fund, weekly: wk, autopay: { ...c.fund.autopay, amount: wk } } }))
    toast(`Weekly saving set to ${inr(wk)}. See Safety Fund.`)
  }

  if (!bill) return (
    <div><PageHeader title="Payment Planner" sub="PayRhythm suggests what to do when you may not have enough for every bill." />
      <Callout tone="ok">You have no unpaid bills to plan for. Add a bill in My Payments.</Callout></div>
  )
  const r = riskOf(v.pNoFund)
  const chartData = plan ? [
    { name: 'Today’s plan', p: Math.round(v.pNoFund * 100), c: '#DC2626' },
    { name: plan.needMove ? `Date moved to day ${plan.suggested}` : 'Date stays', p: Math.round(plan.move.pNoFund * 100), c: '#14B09A' },
    { name: 'Lender says no, use safety fund', p: Math.round(plan.fundRun.pShort * 100), c: '#2D5AA8' },
  ] : []

  return (
    <div>
      <PageHeader title="Payment Planner" sub="What to do when you may not have enough money for every bill." />
      <Callout tone="warn" icon={Handshake} title="The lender decides">PayRhythm can help you ask for a new due date, but a lender may say no. Every plan below also works if the answer is no.</Callout>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-[220px] flex-1"><label htmlFor="pl-bill" className="mb-1.5 block text-sm font-semibold text-navy-800">Plan for this bill</label>
              <Select id="pl-bill" value={billId} onChange={(e) => setBillId(e.target.value)}>{open.map((b) => <option key={b.id} value={b.id}>{b.name} · {inr(b.amount)} · day {b.dueDay}</option>)}</Select></div>
            <Button size="lg" icon={Wand2} disabled={busy} onClick={generate}>{busy ? 'Working it out…' : plan ? 'Generate again' : 'Generate My Payment Plan'}</Button>
          </div>
          <div className="mt-5 rounded-2xl p-4" style={{ background: r.soft }}>
            <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-bold text-navy-800">{bill.name}: {inr(bill.amount)} due day {bill.dueDay} ({fmtLong(addDays(t0, bill.dueDay))})</p><RiskBadge risk={r} /></div>
            <p className="mt-1.5 text-sm" style={{ color: r.text }}>
              {v.pNoFund < 0.15 ? 'You are expected to have enough money. A plan is optional.' : `You may be short by about ${inr(Math.round(v.gap / 10) * 10)}. The chance is ${pctText(v.pNoFund)}.`}
            </p>
          </div>

          {!plan && !busy && <p className="mt-5 text-sm text-ink-soft">Press <b>Generate My Payment Plan</b> to see your steps, based on your sample numbers.</p>}
          {busy && <div className="mt-6 flex items-center gap-3 text-sm text-ink-soft"><Sparkles className="animate-pulse text-teal-500" size={20} /> Trying 1,000 possible weeks and comparing options…</div>}

          {plan && (
            <ol className="mt-6 space-y-5 animate-rise">
              <li className="flex gap-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-800 font-display font-bold text-teal-300">1</span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-navy-800">{plan.needMove ? `Ask for a new due date: day ${plan.suggested}` : 'Your due date is already after payday'}</h3>
                  {plan.needMove ? (
                    <>
                      <p className="mt-1 text-sm text-ink-soft">Your next payday is expected around day {model.sim.nextPayday}. Ask the lender to move the due date from day {bill.dueDay} to <b>{fmtLong(addDays(t0, plan.suggested))}</b>, a few days after payday. If they agree, your chance of missing falls from {pctText(v.pNoFund)} to <b>{pctText(plan.move.pNoFund)}</b>.</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2"><Badge tone="amber">Approval depends on the lender</Badge><Button size="sm" variant="soft" icon={FileText} onClick={() => setLetter(true)}>Draft my letter</Button></div>
                    </>
                  ) : <p className="mt-1 text-sm text-ink-soft">No date change is needed for this bill.</p>}
                </div>
              </li>
              <li className="flex gap-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-800 font-display font-bold text-teal-300">2</span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-navy-800">If the lender says no, use your safety fund</h3>
                  <p className="mt-1 text-sm text-ink-soft">You have <b>{inr(data.fund.balance)}</b> saved. With it, your chance of missing falls to <b>{pctText(plan.fundRun.pShort)}</b>.{' '}
                    {v.recFund > data.fund.balance ? `A fund of about ${inr(v.recFund)} would cover 9 in 10 cases, so you could add ${inr(v.recFund - data.fund.balance)} more.` : 'Your fund is enough for at least 9 in 10 cases.'}</p>
                  <div className="mt-2 flex flex-wrap gap-2"><Button size="sm" variant="soft" icon={PiggyBank} onClick={() => go('app-fund')}>Open safety fund</Button>{v.recFund > data.fund.balance && <Button size="sm" variant="ghost" onClick={saveWeekly}>Save more each week</Button>}</div>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-800 font-display font-bold text-teal-300">3</span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-navy-800">If money is short for several bills, pay in this order</h3>
                  <p className="mt-1 text-sm text-ink-soft">Bills that are reported to credit bureaus come first, then bigger late fees, then earlier dates.</p>
                  <div className="mt-2 flex items-center gap-2 text-sm"><Toggle checked={withFund} onChange={setWithFund} label="Include safety fund" /> <span className="text-ink-soft">Count my safety fund as available money ({inr(money)} in total)</span></div>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-800 font-display font-bold text-teal-300">4</span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-navy-800">Other ideas if the lender says no</h3>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink-soft">
                    <li>Pay part of the bill on time and ask the lender in writing for a short grace period for the rest.</li>
                    <li>Ask if a weekly repayment plan is possible. Compare the total cost first, because some plans cost more and a missed weekly payment can bring penalties faster.</li>
                    <li>For new loans, pick a due date just after payday when the loan starts.</li>
                  </ul>
                </div>
              </li>
              <div className="flex flex-wrap gap-2 pl-[52px]"><Button variant="dark" icon={ClipboardCopy} onClick={copyPlan}>Copy my plan</Button></div>
            </ol>
          )}
        </Card>

        <div className="space-y-5">
          <Card>
            <h3 className="font-bold text-navy-800">Chance of missing this bill</h3>
            {plan ? (
              <div className="mt-3 h-56">
                <ResponsiveContainer>
                  <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 36, left: 4, bottom: 0 }}>
                    <CartesianGrid stroke="#E2E8F2" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} fontSize={11} tickFormatter={(x) => x + '%'} />
                    <YAxis type="category" dataKey="name" width={108} tickLine={false} axisLine={false} fontSize={11} />
                    <Tooltip content={<ChartTip valFmt={(x) => x + '%'} />} cursor={{ fill: 'rgba(11,31,63,.04)' }} />
                    <Bar dataKey="p" name="Chance of missing" radius={[0, 6, 6, 0]}>
                      {chartData.map((c) => <Cell key={c.name} fill={c.c} />)}
                      <LabelList dataKey="p" position="right" formatter={(x) => x + '%'} fontSize={12} fill="#0B1F3F" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : <p className="mt-2 text-sm text-ink-soft">Generate your plan to compare the options in a chart.</p>}
          </Card>
          <Card>
            <h3 className="flex items-center gap-2 font-bold text-navy-800"><ListOrdered size={18} className="text-teal-600" /> Priority order</h3>
            <p className="mt-1 text-xs text-ink-mute">Using {inr(money)} available. Bills due in the next 20 days.</p>
            <ol className="mt-3 space-y-2">
              {prio.rows.map(({ bill: b, ok }, i) => (
                <li key={b.id} className="flex items-center gap-3 rounded-xl border border-paper-line p-2.5 text-sm">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-bold text-navy-800">{i + 1}</span>
                  <div className="min-w-0 flex-1"><p className="truncate font-semibold text-navy-800">{b.name}</p><p className="text-xs text-ink-mute">{inr(b.amount)} · day {b.dueDay}{b.reported ? ' · reported to credit' : ''}</p></div>
                  <Badge tone={ok ? 'green' : 'amber'}>{ok ? 'Pay in full' : 'Ask for time'}</Badge>
                </li>
              ))}
            </ol>
            <p className="mt-2 text-xs text-ink-mute">Left after these bills: {inr(prio.left)}.</p>
          </Card>
        </div>
      </div>

      <Modal open={letter} onClose={() => setLetter(false)} title="Draft letter to your lender" wide>
        <p className="mb-3 text-sm text-ink-soft">A first draft that AI would write in your language. Read it before you send it. This prototype does not send anything.</p>
        <textarea readOnly value={letterText} rows={14} className="w-full rounded-xl border border-paper-line bg-slate-50 p-3 text-sm text-navy-800" aria-label="Letter text" />
        <div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={() => setLetter(false)}>Close</Button><Button icon={ClipboardCopy} onClick={copyLetter}>Copy letter</Button></div>
      </Modal>
    </div>
  )
}
