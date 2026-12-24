import { useState } from 'react'
import { LockKeyhole, RotateCcw, Save, Trash2 } from 'lucide-react'
import { Badge, Button, Callout, Card, Field, Input, Modal, PageHeader, Select, Toggle } from '../components/ui'
import { INCOME_RANGES, LANGUAGES, OCCUPATIONS } from '../lib/data'
import { validMobile } from '../lib/format'
import { go } from '../lib/router'
import { useStore } from '../lib/store'

export default function Prefs() {
  const { data, updateData, toast, resetDemo, deleteAccount } = useStore()
  const p = data.profile
  const f = data.finance
  const [prof, setProf] = useState({ name: p.name, mobile: p.mobile, occupation: p.occupation, incomeRange: p.incomeRange || 'r3', language: p.language })
  const [fin, setFin] = useState({ balance: String(f.balance), dailySpend: String(f.dailySpend), weeklyIncome: String(f.weeklyIncome), paydayDay: String(f.paydayDay) })
  const [pe, setPe] = useState({})
  const [fe, setFe] = useState({})
  const [modal, setModal] = useState(null)
  const ch = (data.prefs && data.prefs.channels) || { app: true, whatsapp: true, sms: true, voice: false }
  const consent = data.consent || {}

  const saveProf = (e) => {
    e.preventDefault()
    const x = {}
    if (prof.name.trim().length < 2) x.name = 'Please enter your name.'
    if (!validMobile(prof.mobile)) x.mobile = 'Enter a 10 digit Indian mobile number starting with 6, 7, 8 or 9.'
    setPe(x)
    if (Object.keys(x).length) return
    updateData((c) => ({ ...c, profile: { ...c.profile, ...prof, name: prof.name.trim() } }))
    toast('Profile saved.')
  }
  const saveFin = (e) => {
    e.preventDefault()
    const n = (k) => Number(fin[k])
    const x = {}
    if (fin.balance === '' || n('balance') < 0 || n('balance') > 10000000) x.balance = 'Enter your balance, 0 or more.'
    if (!n('dailySpend') || n('dailySpend') < 0) x.dailySpend = 'Enter what you spend each day, above 0.'
    if (!n('weeklyIncome') || n('weeklyIncome') < 0) x.weeklyIncome = 'Enter your usual weekly income, above 0.'
    if (!Number.isInteger(n('paydayDay')) || n('paydayDay') < 1 || n('paydayDay') > 14) x.paydayDay = 'Enter a day from 1 to 14. Day 7 means 7 days from today.'
    setFe(x)
    if (Object.keys(x).length) return
    updateData((c) => ({ ...c, finance: { balance: n('balance'), dailySpend: n('dailySpend'), weeklyIncome: n('weeklyIncome'), paydayDay: n('paydayDay') } }))
    toast('Numbers saved. Your dashboard has been recalculated.')
  }
  const setConsent = (k, v) => {
    updateData((c) => ({ ...c, consent: { ...c.consent, [k]: v } }))
    toast(v ? 'Permission given.' : 'Permission withdrawn. PayRhythm stops reading this data.', v ? 'ok' : 'info')
  }
  const setCh = (k, v) => updateData((c) => ({ ...c, prefs: { ...(c.prefs || {}), channels: { ...ch, [k]: v } } }))

  return (
    <div>
      <PageHeader title="Settings" sub="Your profile, your numbers, and what PayRhythm is allowed to see." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="font-bold text-navy-800">Profile</h3>
          <form onSubmit={saveProf} noValidate className="mt-4 space-y-4">
            <Field label="Full name" htmlFor="p-name" error={pe.name}><Input id="p-name" value={prof.name} onChange={(e) => setProf({ ...prof, name: e.target.value })} invalid={!!pe.name} /></Field>
            <Field label="Email" htmlFor="p-email" hint="Email cannot be changed in the demo."><Input id="p-email" value={p.email} disabled /></Field>
            <Field label="Mobile number" htmlFor="p-mob" error={pe.mobile}><Input id="p-mob" inputMode="numeric" maxLength={10} value={prof.mobile} onChange={(e) => setProf({ ...prof, mobile: e.target.value.replace(/\D/g, '') })} invalid={!!pe.mobile} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Occupation" htmlFor="p-occ"><Select id="p-occ" value={prof.occupation} onChange={(e) => setProf({ ...prof, occupation: e.target.value })}>{OCCUPATIONS.map((o) => <option key={o}>{o}</option>)}</Select></Field>
              <Field label="Language" htmlFor="p-lang"><Select id="p-lang" value={prof.language} onChange={(e) => setProf({ ...prof, language: e.target.value })}>{LANGUAGES.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</Select></Field>
            </div>
            <Field label="Monthly income range" htmlFor="p-inc"><Select id="p-inc" value={prof.incomeRange} onChange={(e) => setProf({ ...prof, incomeRange: e.target.value })}>{INCOME_RANGES.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</Select></Field>
            <Button type="submit" icon={Save}>Save profile</Button>
          </form>
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-2"><h3 className="font-bold text-navy-800">My financial numbers</h3><Badge tone="sky">Sample data</Badge></div>
          <p className="mt-1 text-sm text-ink-soft">Change these and every page recalculates your forecast.</p>
          <form onSubmit={saveFin} noValidate className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Balance today (₹)" htmlFor="f-bal" error={fe.balance}><Input id="f-bal" type="number" min="0" value={fin.balance} onChange={(e) => setFin({ ...fin, balance: e.target.value })} invalid={!!fe.balance} /></Field>
            <Field label="Spending each day (₹)" htmlFor="f-sp" error={fe.dailySpend}><Input id="f-sp" type="number" min="1" value={fin.dailySpend} onChange={(e) => setFin({ ...fin, dailySpend: e.target.value })} invalid={!!fe.dailySpend} /></Field>
            <Field label="Weekly income (₹)" htmlFor="f-inc" error={fe.weeklyIncome}><Input id="f-inc" type="number" min="1" value={fin.weeklyIncome} onChange={(e) => setFin({ ...fin, weeklyIncome: e.target.value })} invalid={!!fe.weeklyIncome} /></Field>
            <Field label="Next payday in (days)" htmlFor="f-pd" error={fe.paydayDay} hint="Day 7 means 7 days from today."><Input id="f-pd" type="number" min="1" max="14" value={fin.paydayDay} onChange={(e) => setFin({ ...fin, paydayDay: e.target.value })} invalid={!!fe.paydayDay} /></Field>
            <div className="sm:col-span-2"><Button type="submit" icon={Save}>Save and recalculate</Button></div>
          </form>
        </Card>

        <Card>
          <h3 className="flex items-center gap-2 font-bold text-navy-800"><LockKeyhole size={18} className="text-teal-600" /> Your permissions</h3>
          <p className="mt-1 text-sm text-ink-soft">You can take back your permission at any time. PayRhythm then stops reading that data.</p>
          <div className="mt-4 divide-y divide-paper-line">
            {[['bank', 'Bank records', 'Used to learn your pay days and spending.'], ['credit', 'Credit record', 'Used for the monthly check for mistakes.']].map(([k, t, d]) => (
              <div key={k} className="flex items-center justify-between gap-4 py-3.5"><div><p className="font-semibold text-navy-800">{t}</p><p className="text-sm text-ink-soft">{d}</p></div><Toggle checked={consent[k] !== false && !!consent.given} onChange={(v) => setConsent(k, v)} label={t} /></div>
            ))}
          </div>
          {consent.given && <p className="mt-2 text-xs text-ink-mute">Permission first given on {new Date(consent.date || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}.</p>}
        </Card>

        <Card>
          <h3 className="font-bold text-navy-800">How should we alert you?</h3>
          <div className="mt-3 divide-y divide-paper-line">
            {[['app', 'In the app'], ['whatsapp', 'WhatsApp'], ['sms', 'SMS'], ['voice', 'Voice call']].map(([k, t]) => (
              <div key={k} className="flex items-center justify-between py-3"><span className="font-medium text-navy-800">{t}</span><Toggle checked={!!ch[k]} onChange={(v) => setCh(k, v)} label={t} /></div>
            ))}
          </div>
          <p className="mt-2 text-xs text-ink-mute">Nothing is actually sent in this prototype.</p>
        </Card>
      </div>

      <Card className="mt-5">
        <h3 className="font-bold text-navy-800">Demo data</h3>
        <div className="mt-3 flex flex-wrap gap-3">
          <Button variant="ghost" icon={RotateCcw} onClick={() => setModal('reset')}>Reset sample data</Button>
          <Button variant="danger" icon={Trash2} onClick={() => setModal('delete')}>Delete my demo account</Button>
        </div>
      </Card>

      <Modal open={modal === 'reset'} onClose={() => setModal(null)} title="Reset sample data?">
        <p className="text-ink-soft">Your bills, income, safety fund and alerts go back to the starting sample numbers. Your profile stays.</p>
        <div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={() => setModal(null)}>Cancel</Button><Button onClick={() => { resetDemo(); setModal(null); toast('Sample data reset.') }}>Reset</Button></div>
      </Modal>
      <Modal open={modal === 'delete'} onClose={() => setModal(null)} title="Delete this demo account?">
        <p className="text-ink-soft">This removes the account and all its saved data from this browser. You cannot undo this.</p>
        <div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={() => setModal(null)}>Keep it</Button><Button variant="danger" onClick={() => { deleteAccount(); setModal(null); go('') }}>Delete</Button></div>
      </Modal>
    </div>
  )
}
