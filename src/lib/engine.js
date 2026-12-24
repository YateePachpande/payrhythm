// PayRhythm prediction engine (simulated, runs in the browser).
//
// Statistical part: a bootstrap Monte Carlo simulation. It re-uses the user's own past
// pay delays, payout sizes and daily spending to build ~1,000 possible versions of the
// coming weeks, then counts how often the balance is too low on a bill's due day.
//
// The "AI" part of the product (reading records, writing alerts and letters) is NOT a
// trained model in this prototype. Those texts are produced by templates in lib/text.js.

export function rng(seed) {
  let a = seed | 0
  return function () {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// 84 fixed "spending swing" factors (mean 1) standing in for 12 weeks of daily spending.
export const SPEND_FACTORS = (() => {
  const r = rng(11)
  const norm = () => {
    let u = 0
    while (u === 0) u = r()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r())
  }
  const f = []
  for (let i = 0; i < 84; i++) f.push(Math.min(1.9, Math.max(0.4, 1 + 0.22 * norm())))
  const mean = f.reduce((a, b) => a + b, 0) / f.length
  return f.map((x) => x / mean)
})()

export function quantile(sorted, p) {
  const n = sorted.length
  if (!n) return 0
  const i = (n - 1) * p
  const lo = Math.floor(i)
  const hi = Math.ceil(i)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo)
}

export const RISK = {
  safe: { key: 'safe', label: 'Safe to pay', short: 'Safe', color: '#16A34A', soft: '#DCFCE7', text: '#166534' },
  caution: { key: 'caution', label: 'Possible shortfall', short: 'Watch', color: '#D97706', soft: '#FEF3C7', text: '#92400E' },
  high: { key: 'high', label: 'High risk of missing', short: 'High risk', color: '#DC2626', soft: '#FEE2E2', text: '#991B1B' },
}

export function riskOf(p) {
  if (p < 0.15) return RISK.safe
  if (p < 0.5) return RISK.caution
  return RISK.high
}

export function pctText(p) {
  if (p <= 0) return '0%'
  if (p >= 0.995) return 'over 99%'
  if (p < 0.005) return 'under 1%'
  return Math.round(p * 100) + '%'
}

/**
 * simulate({ balance, dailySpend, weeklyIncome, paydayDay, history, bills, fund, horizon, n, seed })
 *  - history: [{ amount, delay }]  past paydays (delay = days late)
 *  - bills:   [{ id, amount, dueDay }]  dueDay counted in days from today (today = day 0)
 *  - fund:    safety fund that may be used to cover a bill
 * Two balance tracks run together per path: A (no safety fund) and B (with it).
 */
export function simulate(p) {
  const n = p.n || 1000
  const seed = p.seed || 2024
  const r = rng(seed)
  const bills = (p.bills || []).filter((b) => b.amount > 0 && b.dueDay >= 1)
  const horizon = Math.max(30, ...bills.map((b) => b.dueDay + 1))
  const hist = p.history && p.history.length ? p.history : [{ amount: p.weeklyIncome, delay: 0 }]
  const histMean = hist.reduce((a, h) => a + h.amount, 0) / hist.length || 1
  const delays = hist.map((h) => Math.max(0, h.delay || 0))
  const factors = hist.map((h) => h.amount / histMean)
  const byDay = {}
  bills.forEach((b) => (byDay[b.dueDay] = (byDay[b.dueDay] || []).concat(b)))

  const balA = []
  for (let d = 0; d <= horizon; d++) balA.push(new Float64Array(n))
  const res = {}
  bills.forEach((b) => (res[b.id] = { missA: 0, missB: 0, balDue: new Float64Array(n), need: new Float64Array(n) }))
  const sample = []
  const firstPay = []
  let incomeTotal14 = 0

  for (let i = 0; i < n; i++) {
    const inc = new Float64Array(horizon + 8)
    let first = -1
    for (let k = 0; p.paydayDay + 7 * k <= horizon + 3; k++) {
      const day = p.paydayDay + 7 * k + delays[Math.floor(r() * delays.length)]
      const amt = p.weeklyIncome * factors[Math.floor(r() * factors.length)]
      if (day <= horizon) inc[day] += amt
      if (k === 0) first = day
      if (day <= 14) incomeTotal14 += amt
    }
    firstPay.push(first)
    let a = p.balance
    let b = p.balance
    let fundLeft = p.fund || 0
    balA[0][i] = a
    let idx = 0
    let left = 0
    const path = [a]
    for (let d = 1; d <= horizon; d++) {
      if (left === 0) {
        idx = Math.floor(r() * SPEND_FACTORS.length)
        left = 3
      }
      const s = p.dailySpend * SPEND_FACTORS[idx % SPEND_FACTORS.length]
      idx++
      left--
      a += inc[d] - s
      b += inc[d] - s
      const due = byDay[d]
      if (due) {
        for (const bill of due) {
          const o = res[bill.id]
          o.balDue[i] = a
          o.need[i] = Math.max(0, bill.amount - a)
          if (a < bill.amount) o.missA++
          // track B: may use the safety fund
          if (b < bill.amount) {
            const useF = Math.min(fundLeft, bill.amount - Math.max(b, 0))
            if (b + useF >= bill.amount) {
              fundLeft -= useF
              b += useF
            } else o.missB++
          }
          a -= bill.amount
          b -= bill.amount
        }
      }
      balA[d][i] = a
      if (i < 24) path.push(a)
    }
    if (i < 24) sample.push(path)
  }

  const bands = balA.map((arr, d) => {
    const s = Float64Array.from(arr).sort()
    return { day: d, p10: quantile(s, 0.1), p50: quantile(s, 0.5), p90: quantile(s, 0.9) }
  })
  const out = {}
  let any = 0
  bills.forEach((b) => {
    const o = res[b.id]
    const bal = Float64Array.from(o.balDue).sort()
    const need = Float64Array.from(o.need).sort()
    const needPos = Array.from(need).filter((x) => x > 0)
    const medBal = quantile(bal, 0.5)
    out[b.id] = {
      pNoFund: o.missA / n,
      pShort: o.missB / n,
      medBal,
      gap: needPos.length ? quantile(needPos, 0.5) : 0,
      expectedGap: b.amount - medBal, // positive = shortfall, negative = surplus
      recFund: Math.ceil(quantile(need, 0.9) / 100) * 100,
    }
    any = Math.max(any, o.missA / n)
  })
  const fp = Float64Array.from(firstPay).sort()
  const pd = {}
  firstPay.forEach((d) => (pd[d] = (pd[d] || 0) + 1))
  const paydayDist = Object.keys(pd)
    .map(Number)
    .sort((x, y) => x - y)
    .map((d) => ({ day: d, count: pd[d], share: pd[d] / n }))
  return {
    bands,
    sample,
    bills: out,
    pAny: any,
    paydayDist,
    nextPayday: Math.round(quantile(fp, 0.5)),
    expectedIncome14: incomeTotal14 / n,
    horizon,
    n,
  }
}

// Plain, non-random walk-through used by the Ravi demo (matches the presentation numbers).
export function walk({ balance, dailySpend, income, payday, dueDay, emi, fund = 0, days = 14 }) {
  const rows = []
  let bal = balance
  let paid = false
  for (let d = 0; d <= days; d++) {
    if (d > 0) {
      bal -= dailySpend
      if (d === payday) bal += income
    }
    let usedFund = 0
    let status = ''
    if (d === dueDay) {
      if (bal >= emi) {
        paid = true
        status = 'Paid'
      } else if (bal + fund >= emi) {
        usedFund = emi - bal
        bal += usedFund
        paid = true
        status = 'Paid with safety fund'
      } else status = 'Missed'
      if (paid) bal -= emi
    }
    rows.push({ day: d, balance: Math.round(bal), event: status, usedFund })
  }
  return { rows, paid }
}

// Order bills for a user who cannot pay everything.
export function priorityOrder(bills, money) {
  const order = bills
    .slice()
    .sort((a, b) => (b.reported ? 1 : 0) - (a.reported ? 1 : 0) || (b.penalty || 0) - (a.penalty || 0) || a.dueDay - b.dueDay)
  let left = money
  return {
    rows: order.map((b) => {
      const ok = b.amount <= left
      if (ok) left -= b.amount
      return { bill: b, ok }
    }),
    left,
  }
}
