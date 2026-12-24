import { useState } from 'react'
import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from 'recharts'
import { CheckCircle2, ClipboardCopy, FileSearch, Lightbulb, ShieldAlert, TriangleAlert } from 'lucide-react'
import { Badge, Button, Callout, Card, Modal, PageHeader, Stat, cx } from '../components/ui'
import { fmtDate, inr } from '../lib/format'
import { disputeLetter } from '../lib/text'
import { useStore } from '../lib/store'

const BAND = (s) => (s >= 750 ? 'Excellent' : s >= 700 ? 'Good' : s >= 650 ? 'Fair' : 'Needs care')

export default function Credit() {
  const { data, updateData, toast } = useStore()
  const c = data.credit
  const [letter, setLetter] = useState(false)
  const [busy, setBusy] = useState(false)
  const log = data.payLog || []
  const errors = c.accounts.filter((a) => !a.ok)
  const off = data.consent && data.consent.credit === false
  const pct = Math.round(((c.score - 300) / 600) * 100)

  const review = () => {
    setBusy(true)
    setTimeout(() => {
      updateData((cur) => ({ ...cur, credit: { ...cur.credit, reviewDone: true, reviewDate: new Date().toISOString() } }))
      setBusy(false)
      toast(errors.length ? `Review finished. ${errors.length} possible mistake found.` : 'Review finished. No mistakes found.', errors.length ? 'warn' : 'ok')
    }, 900)
  }
  const send = () => {
    updateData((cur) => ({ ...cur, credit: { ...cur.credit, disputeStatus: 'sent' } }))
    setLetter(false)
    toast('Marked as sent (simulated). Nothing was actually sent.', 'info')
  }
  const copy = () => { try { navigator.clipboard.writeText(disputeLetter({ name: data.profile.name })).then(() => toast('Letter copied.'), () => toast('Could not copy. Please select the text.', 'warn')) } catch (e) { toast('Could not copy. Please select the text.', 'warn') } }

  if (off) return (
    <div><PageHeader title="My Credit Health" sub="Your credit record, checked every month for mistakes." />
      <Card className="py-10 text-center"><ShieldAlert className="mx-auto text-ink-mute" size={32} /><h2 className="mt-3 text-xl font-bold text-navy-800">Credit record permission is off</h2><p className="mx-auto mt-1 max-w-md text-ink-soft">You withdrew your permission, so PayRhythm is not reading your credit record. You can turn it back on any time.</p>
        <Button className="mt-5" onClick={() => { updateData((d) => ({ ...d, consent: { ...d.consent, credit: true } })); toast('Credit record permission is on.') }}>Turn it on</Button></Card></div>
  )

  return (
    <div>
      <PageHeader title="My Credit Health" sub="Paying bills on time is the biggest factor in a credit score. PayRhythm helps you avoid missed payments and watches for mistakes." />
      <Callout tone="warn" icon={TriangleAlert} title="Sample data only">This score and record are made up for the demo. PayRhythm cannot change your credit score or promise it will improve. It helps you avoid missed payments and catch mistakes.</Callout>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <Card className="text-center">
          <div className="flex items-center justify-between"><h3 className="font-bold text-navy-800">Credit score</h3><Badge tone="sky">Sample data</Badge></div>
          <div className="relative mx-auto mt-2 h-56 w-full max-w-[260px]">
            <ResponsiveContainer>
              <RadialBarChart data={[{ v: pct }]} innerRadius="72%" outerRadius="100%" startAngle={210} endAngle={-30} barSize={18}>
                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                <RadialBar dataKey="v" cornerRadius={10} fill="#14B09A" background={{ fill: '#E2E8F2' }} isAnimationActive={false} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 grid place-items-center"><div><p className="font-display text-5xl font-extrabold text-navy-800">{c.score}</p><p className="text-sm font-semibold text-teal-700">{BAND(c.score)}</p><p className="text-xs text-ink-mute">out of 900</p></div></div>
          </div>
        </Card>
        <div className="grid content-start gap-4 sm:grid-cols-2 lg:col-span-2">
          <Stat icon={CheckCircle2} tone="green" label="Paid on time (12 months)" value={`${c.history.filter((h) => h.status === 'ontime').length} of 12`} sub="From the sample record" />
          <Stat icon={ShieldAlert} tone={errors.length && c.disputeStatus !== 'sent' ? 'amber' : 'green'} label="Missed payments reported" value={`${c.history.filter((h) => h.status === 'late-error').length}`} sub={errors.length ? 'This looks like a mistake. See below.' : 'None'} />
          <Stat icon={FileSearch} tone="teal" label="Last monthly review" value={c.reviewDate ? fmtDate(c.reviewDate) : 'Not yet'} sub={c.reviewDone ? `${errors.length} possible mistake${errors.length === 1 ? '' : 's'} found` : 'Run a review below'} />
          <Stat icon={CheckCircle2} tone="teal" label="Paid through PayRhythm" value={log.length} sub={log.length ? 'Marked as paid on time' : 'Mark bills as paid in My Payments'} />
        </div>
      </div>

      <Card className="mt-5">
        <h3 className="font-bold text-navy-800">Payment history</h3>
        <p className="text-sm text-ink-soft">Each box is one month. Green is on time. Amber is a payment shown as late in your record.</p>
        <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-12">
          {c.history.map((h) => (
            <div key={h.id} className={cx('rounded-xl p-2 text-center', h.status === 'ontime' ? 'bg-green-100 text-green-800' : c.disputeStatus === 'sent' ? 'bg-sky-100 text-sky-800' : 'bg-amber-100 text-amber-800')} title={h.status === 'ontime' ? 'Paid on time' : 'Shown as late. Possible mistake'}>
              <p className="text-xs font-semibold">{h.month}</p>
              <p className="mt-0.5 text-lg" aria-hidden="true">{h.status === 'ontime' ? '✓' : '!'}</p>
              <span className="sr-only">{h.status === 'ontime' ? 'Paid on time' : 'Shown as late'}</span>
            </div>
          ))}
        </div>
        {log.length > 0 && (
          <div className="mt-5 border-t border-paper-line pt-4"><p className="mb-2 text-sm font-semibold text-navy-800">Recent payments you marked as paid</p>
            <ul className="space-y-1.5 text-sm">{log.slice(-5).reverse().map((l) => <li key={l.id} className="flex justify-between gap-3"><span className="text-ink-soft">{l.name} · {fmtDate(l.date)}</span><span className="font-semibold text-green-700">{inr(l.amount)} on time</span></li>)}</ul></div>
        )}
      </Card>

      <Card className="mt-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><h3 className="font-bold text-navy-800">Credit report monitoring</h3><p className="text-sm text-ink-soft">Each month PayRhythm compares your credit record with your bank records and flags entries that do not match.</p></div>
          <Button icon={FileSearch} disabled={busy} onClick={review}>{busy ? 'Checking…' : c.reviewDone ? 'Run review again' : 'Run monthly review'}</Button>
        </div>
        <div className="mt-4 overflow-x-auto scroll-thin">
          <table className="w-full min-w-[520px] text-sm">
            <thead><tr className="text-left text-xs uppercase tracking-wide text-ink-mute"><th className="py-2 pr-3 font-semibold">Account</th><th className="py-2 pr-3 font-semibold">What the record says</th><th className="py-2 font-semibold">Check</th></tr></thead>
            <tbody>
              {c.accounts.map((a) => (
                <tr key={a.id} className="border-t border-paper-line align-top">
                  <td className="py-3 pr-3 font-medium text-navy-800">{a.name}</td>
                  <td className="py-3 pr-3 text-ink-soft">{a.says}</td>
                  <td className="py-3">{!c.reviewDone ? <Badge tone="slate">Not checked yet</Badge> : a.ok ? <Badge tone="green">Matches</Badge> : (<><Badge tone={c.disputeStatus === 'sent' ? 'sky' : 'red'}>{c.disputeStatus === 'sent' ? 'Correction requested (simulated)' : 'Does not match'}</Badge><p className="mt-1 max-w-xs text-xs text-ink-soft">{a.note}</p></>)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {c.reviewDone && errors.length > 0 && c.disputeStatus !== 'sent' && (
          <div className="mt-4"><Callout tone="bad" title="A possible mistake in your record">Your bike loan is shown as paid late in March, but your bank shows an on-time payment. You can ask the credit bureau to correct it.
            <div className="mt-2"><Button size="sm" variant="dark" onClick={() => setLetter(true)}>Draft correction letter</Button></div></Callout></div>
        )}
        {c.disputeStatus === 'sent' && <div className="mt-4"><Callout tone="ok">Correction request marked as sent (simulated). Credit bureaus usually have a set time to reply. Keep your bank statement ready.</Callout></div>}
      </Card>

      <Card className="mt-5">
        <h3 className="flex items-center gap-2 font-bold text-navy-800"><Lightbulb size={18} className="text-amber-500" /> How to keep a healthy credit profile</h3>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {['Pay every bill on or before its due date. This matters most.', 'Pay at least the minimum due on credit cards, and avoid using the full limit.', 'Do not take many new loans in a short time.', 'Check your credit record every month for mistakes, and ask for corrections in writing.', 'Keep a small safety fund so a late payday does not become a late payment.', 'Ask your lender for a due date just after payday when you take a new loan.'].map((t) => (
            <li key={t} className="flex gap-2.5 rounded-xl bg-slate-50 p-3 text-sm text-navy-800"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-teal-600" />{t}</li>
          ))}
        </ul>
      </Card>

      <Modal open={letter} onClose={() => setLetter(false)} title="Draft correction letter" wide>
        <p className="mb-3 text-sm text-ink-soft">A first draft that AI would write for you. Read it before you send it.</p>
        <textarea readOnly rows={13} value={disputeLetter({ name: data.profile.name })} className="w-full rounded-xl border border-paper-line bg-slate-50 p-3 text-sm text-navy-800" aria-label="Letter text" />
        <div className="mt-4 flex flex-wrap justify-end gap-2"><Button variant="ghost" onClick={copy} icon={ClipboardCopy}>Copy letter</Button><Button onClick={send}>Mark as sent (simulated)</Button></div>
      </Modal>
    </div>
  )
}
