import { useMemo, useState } from 'react'
import { AlarmClock, BellRing, CheckCheck, ChevronRight, Siren, TriangleAlert } from 'lucide-react'
import { Badge, Button, Card, PageHeader, RiskBadge, Segmented, cx } from '../components/ui'
import { buildAlerts } from '../lib/alerts'
import { fmtLong } from '../lib/format'
import { go } from '../lib/router'
import { useModel, useStore } from '../lib/store'

const CH = { app: 'App', whatsapp: 'WhatsApp', sms: 'SMS', voice: 'Voice call' }

export default function Alerts() {
  const { data, updateData, toast } = useStore()
  const model = useModel()
  const [tab, setTab] = useState('inbox')
  const [only, setOnly] = useState(false)
  const alerts = useMemo(() => buildAlerts(data, model), [data, model])
  const read = data.alertsRead
  const sent = alerts.filter((a) => a.sent)
  const sched = alerts.filter((a) => !a.sent).sort((a, b) => a.sendDay - b.sendDay)
  const unread = sent.filter((a) => !read[a.id]).length
  const shown = (tab === 'inbox' ? sent : sched).filter((a) => !(only && read[a.id]))
  const channels = Object.entries((data.prefs && data.prefs.channels) || { app: true, whatsapp: true, sms: true, voice: false }).filter(([, on]) => on).map(([k]) => CH[k])

  const mark = (id) => updateData((c) => ({ ...c, alertsRead: { ...c.alertsRead, [id]: true } }))
  const markAll = () => {
    updateData((c) => ({ ...c, alertsRead: { ...c.alertsRead, ...Object.fromEntries(sent.map((a) => [a.id, true])) } }))
    toast('All alerts marked as read.')
  }
  const setLang = (l) => { updateData((c) => ({ ...c, profile: { ...c.profile, language: l } })); toast(l === 'hi' ? 'अलर्ट अब हिन्दी में हैं।' : 'Alerts are now in English.') }
  const Icon = (a) => (a.kind === 'Shortfall predicted' ? Siren : a.kind === '1 day before' ? AlarmClock : BellRing)

  return (
    <div>
      <PageHeader title="Smart Alerts" sub="PayRhythm warns you 5 days and 1 day before a bill, and whenever it predicts a shortage.">
        <Segmented label="Alert language" value={data.profile.language} onChange={setLang} options={[{ id: 'en', label: 'English' }, { id: 'hi', label: 'हिन्दी' }]} />
        <Button variant="dark" size="sm" icon={CheckCheck} disabled={!unread} onClick={markAll}>Mark all as read</Button>
      </PageHeader>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Alert list" value={tab} onChange={setTab} options={[{ id: 'inbox', label: `Received (${sent.length})` }, { id: 'sched', label: `Scheduled (${sched.length})` }]} />
        {tab === 'inbox' && <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-soft"><input type="checkbox" className="h-4 w-4 accent-teal-500" checked={only} onChange={(e) => setOnly(e.target.checked)} /> Show unread only</label>}
      </div>

      <div className="space-y-3">
        {shown.map((a) => {
          const I = Icon(a)
          const isRead = !!read[a.id]
          return (
            <Card key={a.id} className={cx('animate-rise p-4 transition', !isRead && a.sent && 'ring-2 ring-teal-300/60')}>
              <div className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: a.risk.soft, color: a.risk.text }}><I size={21} /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-navy-800">{a.kind}</p>
                    <RiskBadge risk={a.risk} />
                    {a.sent && !isRead && <Badge tone="teal">New</Badge>}
                    {!a.sent && <Badge tone="slate">Sends on day {a.sendDay}, {fmtLong(a.date)}</Badge>}
                  </div>
                  <p className="mt-1.5 text-[0.98rem] leading-relaxed text-navy-800" lang={data.profile.language}>{a.body}</p>
                  <p className="mt-1.5 text-xs text-ink-mute">{a.sent ? `Sent today by ${channels.join(', ') || 'no channel selected'}` : `Will be sent by ${channels.join(', ') || 'no channel selected'}`}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {a.risk.key !== 'safe' && <Button size="sm" variant="dark" icon={ChevronRight} onClick={() => { updateData({ plannerBill: a.billId }); go('app-planner') }}>Open payment plan</Button>}
                    {a.sent && !isRead && <Button size="sm" variant="soft" onClick={() => mark(a.id)}>Mark as read</Button>}
                    {a.sent && isRead && <span className="inline-flex items-center gap-1 text-sm text-ink-mute"><CheckCheck size={16} /> Read</span>}
                  </div>
                </div>
              </div>
            </Card>
          )
        })}
        {!shown.length && (
          <Card className="py-10 text-center"><TriangleAlert className="mx-auto text-ink-mute" /><p className="mt-2 font-semibold text-navy-800">{tab === 'inbox' ? (only ? 'No unread alerts. You are all caught up.' : 'No alerts yet.') : 'No scheduled alerts.'}</p></Card>
        )}
      </div>
      <p className="mt-5 text-xs text-ink-mute">Alert text is written from templates in this prototype. In the real product, AI would write it in your own words and language. Nothing is actually sent.</p>
    </div>
  )
}
