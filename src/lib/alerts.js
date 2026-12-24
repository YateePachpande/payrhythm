import { riskOf } from './engine'
import { addDays, todayNoon } from './format'
import { alertText } from './text'

// Builds the alert list from the current prediction. Today is day 0.
export function buildAlerts(data, model) {
  if (!model) return []
  const lang = data.profile.language || 'en'
  const t0 = todayNoon()
  const out = []
  model.open.forEach((b) => {
    const v = model.sim.bills[b.id]
    if (!v) return
    const risk = riskOf(v.pNoFund)
    const gap = Math.round(v.gap / 10) * 10
    const base = { name: b.name, amount: b.amount, gap, risk: risk.key, p: v.pNoFund }
    const five = Math.max(0, b.dueDay - 5)
    const oneD = Math.max(0, b.dueDay - 1)
    out.push({
      id: b.id + '-5', kind: '5 days before', billId: b.id, risk, sendDay: five, sent: five <= 0,
      date: addDays(t0, five), body: alertText('five', lang, { ...base, days: Math.min(5, b.dueDay) }),
    })
    out.push({
      id: b.id + '-1', kind: '1 day before', billId: b.id, risk, sendDay: oneD, sent: oneD <= 0,
      date: addDays(t0, oneD), body: alertText('one', lang, base),
    })
    if (v.pNoFund >= 0.2) {
      out.push({
        id: b.id + '-short', kind: 'Shortfall predicted', billId: b.id, risk, sendDay: 0, sent: true,
        date: t0, body: alertText('short', lang, base),
      })
    }
  })
  const sev = { high: 0, caution: 1, safe: 2 }
  return out.sort((a, b) => Number(b.sent) - Number(a.sent) || sev[a.risk.key] - sev[b.risk.key] || a.sendDay - b.sendDay)
}
