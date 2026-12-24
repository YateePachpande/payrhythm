import { useMemo, useState } from 'react'
import { CheckCircle2, ChevronRight, Pencil, Plus, Receipt, Trash2 } from 'lucide-react'
import { Badge, Button, Callout, Card, Field, Input, Modal, PageHeader, RiskBadge, Select, cx } from '../components/ui'
import { addDays, fmtLong, inr, inrSigned, todayNoon, uid } from '../lib/format'
import { pctText, riskOf } from '../lib/engine'
import { go } from '../lib/router'
import { useModel, useStore } from '../lib/store'

const TYPES = ['Loan EMI', 'Credit card', 'Rent', 'Utility', 'Other']
const BLANK = { name: '', type: 'Loan EMI', amount: '', dueDay: '', reported: false, penalty: '' }

function BillForm({ initial, onSave, onClose }) {
  const [f, setF] = useState(initial ? { ...initial, amount: String(initial.amount), dueDay: String(initial.dueDay), penalty: String(initial.penalty || '') } : BLANK)
  const [err, setErr] = useState({})
  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const submit = (e) => {
    e.preventDefault()
    const x = {}
    const amt = Number(f.amount)
    const dd = Number(f.dueDay)
    if (f.name.trim().length < 2) x.name = 'Give this bill a name.'
    if (!amt || amt <= 0) x.amount = 'Enter an amount above zero.'
    if (!Number.isInteger(dd) || dd < 1 || dd > 60) x.dueDay = 'Enter a day from 1 to 60. Day 1 is tomorrow.'
    setErr(x)
    if (Object.keys(x).length) return
    onSave({ id: initial ? initial.id : uid(), name: f.name.trim(), type: f.type, amount: amt, dueDay: dd, reported: !!f.reported, penalty: Number(f.penalty) || 0 })
  }
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field label="Bill name" htmlFor="b-name" error={err.name}><Input id="b-name" value={f.name} onChange={set('name')} invalid={!!err.name} placeholder="Bike loan EMI" maxLength={40} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Type" htmlFor="b-type"><Select id="b-type" value={f.type} onChange={set('type')}>{TYPES.map((t) => <option key={t}>{t}</option>)}</Select></Field>
        <Field label="Amount (₹)" htmlFor="b-amt" error={err.amount}><Input id="b-amt" type="number" min="1" value={f.amount} onChange={set('amount')} invalid={!!err.amount} /></Field>
        <Field label="Due in how many days?" htmlFor="b-due" error={err.dueDay} hint="Day 5 means 5 days from today."><Input id="b-due" type="number" min="1" max="60" value={f.dueDay} onChange={set('dueDay')} invalid={!!err.dueDay} /></Field>
        <Field label="Late fee (₹, optional)" htmlFor="b-pen"><Input id="b-pen" type="number" min="0" value={f.penalty} onChange={set('penalty')} /></Field>
      </div>
      <label className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5 text-sm">
        <input id="b-rep" type="checkbox" className="mt-0.5 h-5 w-5 accent-teal-500" checked={f.reported} onChange={set('reported')} />
        <span className="text-navy-800">Missing this payment can be reported to credit bureaus (loans and credit cards usually are).</span>
      </label>
      <div className="flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit">{initial ? 'Save changes' : 'Add bill'}</Button></div>
    </form>
  )
}

export default function Payments() {
  const { data, updateData, toast } = useStore()
  const model = useModel()
  const t0 = todayNoon()
  const [modal, setModal] = useState(null) // {kind:'add'|'edit'|'pay'|'delete', bill}
  const open = model.open.slice().sort((a, b) => a.dueDay - b.dueDay)
  const paidBills = data.bills.filter((b) => data.paid[b.id])
  const rows = open.map((b) => ({ b, v: model.sim.bills[b.id] }))
  const worst = rows.slice().sort((a, b) => b.v.pNoFund - a.v.pNoFund)[0]

  const recommend = (id) => {
    updateData({ plannerBill: id })
    go('app-planner')
  }
  const pay = (b, useFund) => {
    updateData((cur) => {
      const need = useFund ? Math.max(0, b.amount - cur.finance.balance) : 0
      return {
        ...cur,
        finance: { ...cur.finance, balance: Math.max(0, cur.finance.balance - (b.amount - need)) },
        fund: need ? { ...cur.fund, balance: cur.fund.balance - need, history: [...cur.fund.history, { id: uid(), date: new Date().toISOString(), amount: -need, kind: 'Used for ' + b.name }] } : cur.fund,
        paid: { ...cur.paid, [b.id]: true },
        payLog: [...(cur.payLog || []), { id: uid(), billId: b.id, name: b.name, amount: b.amount, date: new Date().toISOString(), onTime: true, usedFund: need }],
      }
    })
    toast(`${b.name} marked as paid on time.${useFund ? ' Safety fund used for the gap.' : ''}`)
    setModal(null)
  }
  const tryPay = (b) => {
    const bal = data.finance.balance
    if (bal >= b.amount) return pay(b, false)
    if (bal + data.fund.balance >= b.amount) return setModal({ kind: 'pay', bill: b })
    toast(`You have ${inr(bal)} and ${inr(data.fund.balance)} in your safety fund. That is not enough for ${inr(b.amount)} yet. See the Payment Planner.`, 'warn')
  }
  const save = (b) => {
    updateData((cur) => ({ ...cur, bills: modal.kind === 'edit' ? cur.bills.map((x) => (x.id === b.id ? b : x)) : [...cur.bills, b] }))
    toast(modal.kind === 'edit' ? 'Bill updated. Your forecast is recalculated.' : 'Bill added. Your forecast is recalculated.')
    setModal(null)
  }
  const del = (b) => {
    updateData((cur) => ({ ...cur, bills: cur.bills.filter((x) => x.id !== b.id) }))
    toast('Bill removed.', 'info')
    setModal(null)
  }
  const unpay = (b) => {
    updateData((cur) => {
      const p = { ...cur.paid }
      delete p[b.id]
      return { ...cur, paid: p, finance: { ...cur.finance, balance: cur.finance.balance + b.amount } }
    })
    toast(`${b.name} is back in your upcoming bills.`, 'info')
  }

  return (
    <div>
      <PageHeader title="My Payments" sub="Every bill coming up, and whether you will have the money on its due day.">
        <Button icon={Plus} onClick={() => setModal({ kind: 'add' })}>Add bill</Button>
      </PageHeader>

      {worst && worst.v.pNoFund >= 0.15 ? (
        <Card className="mb-6 border-2 animate-rise" style={{ borderColor: riskOf(worst.v.pNoFund).color }}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="mb-1.5 flex flex-wrap items-center gap-2"><h2 className="font-bold text-navy-800">Payment prediction</h2><RiskBadge risk={riskOf(worst.v.pNoFund)} /></div>
              <p className="text-[1.05rem] text-navy-800">
                Your {worst.b.name} of <b>{inr(worst.b.amount)}</b> is due on <b>day {worst.b.dueDay}</b>. Based on your expected income and spending, you may be short by <b>{inr(Math.round(worst.v.gap / 10) * 10)}</b>.
              </p>
              <p className="mt-1.5 text-sm text-ink-soft">PayRhythm tried 1,000 possible weeks. In {pctText(worst.v.pNoFund)} of them your balance was too low on that day.</p>
            </div>
            <Button variant="dark" icon={ChevronRight} onClick={() => recommend(worst.b.id)}>View Recommendation</Button>
          </div>
        </Card>
      ) : (
        <Callout tone="ok" icon={CheckCircle2} title="No high-risk bills right now">Keep an eye on this page. PayRhythm updates when your balance, income or bills change.</Callout>
      )}

      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {rows.map(({ b, v }) => {
          const r = riskOf(v.pNoFund)
          const short = v.expectedGap > 0
          return (
            <Card key={b.id} className="flex flex-col animate-rise" style={{ borderTop: `4px solid ${r.color}` }}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0"><p className="truncate font-bold text-navy-800">{b.name}</p><div className="mt-1 flex flex-wrap items-center gap-1.5"><Badge>{b.type}</Badge>{b.reported && <Badge tone="sky">Reported to credit</Badge>}</div></div>
                <p className="font-display text-xl font-bold text-navy-800">{inr(b.amount)}</p>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
                <div><dt className="text-ink-mute">Due date</dt><dd className="font-semibold text-navy-800">Day {b.dueDay} · {fmtLong(addDays(t0, b.dueDay))}</dd></div>
                <div><dt className="text-ink-mute">Expected balance then</dt><dd className="font-semibold text-navy-800">{inrSigned(v.medBal)}</dd></div>
                <div className="col-span-2 rounded-lg px-3 py-2" style={{ background: r.soft }}>
                  <dt className="text-xs" style={{ color: r.text }}>{short ? 'Predicted shortfall' : 'Predicted surplus'}</dt>
                  <dd className="font-display text-lg font-bold" style={{ color: r.text }}>{inr(Math.abs(Math.round(v.expectedGap / 10) * 10))} {short ? 'short' : 'to spare'}</dd>
                </div>
              </dl>
              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-xs"><RiskBadge risk={r} /><span className="font-semibold text-ink-soft">{pctText(v.pNoFund)} chance of a shortfall</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full transition-all duration-700" style={{ width: Math.max(3, v.pNoFund * 100) + '%', background: r.color }} /></div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 pt-1">
                {r.key !== 'safe' && <Button size="sm" variant="dark" onClick={() => recommend(b.id)}>View Recommendation</Button>}
                <Button size="sm" variant="soft" icon={CheckCircle2} onClick={() => tryPay(b)}>Mark as paid</Button>
                <Button size="sm" variant="ghost" icon={Pencil} aria-label={`Edit ${b.name}`} onClick={() => setModal({ kind: 'edit', bill: b })} />
                <Button size="sm" variant="ghost" icon={Trash2} aria-label={`Delete ${b.name}`} onClick={() => setModal({ kind: 'delete', bill: b })} />
              </div>
            </Card>
          )
        })}
        {!rows.length && <Card className="md:col-span-2 xl:col-span-3"><p className="text-ink-soft">No unpaid bills. Add one to see its prediction.</p></Card>}
      </div>

      {paidBills.length > 0 && (
        <Card className="mt-6">
          <h3 className="font-bold text-navy-800">Paid this cycle</h3>
          <ul className="mt-3 divide-y divide-paper-line">
            {paidBills.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <span className="flex items-center gap-2 font-medium text-navy-800"><CheckCircle2 size={17} className="text-green-600" />{b.name} · {inr(b.amount)}</span>
                <Button size="sm" variant="ghost" onClick={() => unpay(b)}>Undo</Button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Modal open={modal && (modal.kind === 'add' || modal.kind === 'edit')} onClose={() => setModal(null)} title={modal && modal.kind === 'edit' ? 'Edit bill' : 'Add a bill'}>
        {modal && (modal.kind === 'add' || modal.kind === 'edit') && <BillForm initial={modal.kind === 'edit' ? modal.bill : null} onSave={save} onClose={() => setModal(null)} />}
      </Modal>
      <Modal open={modal && modal.kind === 'delete'} onClose={() => setModal(null)} title="Remove this bill?">
        {modal && modal.kind === 'delete' && (<><p className="text-ink-soft">{modal.bill.name} will be removed from your list and your forecast.</p><div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={() => setModal(null)}>Keep it</Button><Button variant="danger" onClick={() => del(modal.bill)}>Remove</Button></div></>)}
      </Modal>
      <Modal open={modal && modal.kind === 'pay'} onClose={() => setModal(null)} title="Use your safety fund?">
        {modal && modal.kind === 'pay' && (<><p className="text-ink-soft">Your balance is {inr(data.finance.balance)}. This bill is {inr(modal.bill.amount)}. Use {inr(modal.bill.amount - data.finance.balance)} from your safety fund to pay it on time?</p><div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={() => setModal(null)}>Not now</Button><Button onClick={() => pay(modal.bill, true)}>Use safety fund</Button></div></>)}
      </Modal>
    </div>
  )
}
