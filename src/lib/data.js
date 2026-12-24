import { addDays, todayNoon, uid } from './format'

export const OCCUPATIONS = ['Delivery Partner', 'Freelancer', 'Gig Worker', 'Self-employed', 'Other']
export const INCOME_RANGES = [
  { id: 'r1', label: 'Below ₹10,000', weekly: 2200 },
  { id: 'r2', label: '₹10,000 to ₹20,000', weekly: 3500 },
  { id: 'r3', label: '₹20,000 to ₹35,000', weekly: 4800 },
  { id: 'r4', label: 'Above ₹35,000', weekly: 8500 },
]
export const LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिन्दी (Hindi)' },
]

const DELAYS = [0, 0, 1, 0, 2, 0, 0, 1, 0, 0, 3, 0] // newest first
const FACTORS = [1, 1.04, 0.98, 0.94, 1.1, 1.06, 1.0, 0.9, 1.0, 1.04, 0.98, 1.08]

export function sampleHistory(weekly, source = 'Weekly payout') {
  const t = todayNoon()
  return DELAYS.map((delay, k) => ({
    id: uid(),
    date: addDays(t, -7 * k + delay).toISOString(),
    amount: Math.round((weekly * FACTORS[k]) / 10) * 10,
    delay,
    source,
  })).sort((a, b) => new Date(a.date) - new Date(b.date))
}

export function sampleBills(scale = 1) {
  const s = (n) => Math.round((n * scale) / 10) * 10
  return [
    { id: 'emi', name: 'Bike loan EMI', type: 'Loan EMI', amount: 3200, dueDay: 5, reported: true, penalty: 300 },
    { id: 'card', name: 'Credit card minimum due', type: 'Credit card', amount: s(800), dueDay: 9, reported: true, penalty: 400 },
    { id: 'power', name: 'Electricity bill', type: 'Utility', amount: s(900), dueDay: 12, reported: false, penalty: 50 },
    { id: 'phone', name: 'Phone recharge', type: 'Other', amount: 299, dueDay: 15, reported: false, penalty: 0 },
    { id: 'rent', name: 'Room rent', type: 'Rent', amount: s(3500), dueDay: 20, reported: false, penalty: 200 },
  ]
}

export function sampleFund(weekly = 200, weeks = 11) {
  const t = todayNoon()
  const history = []
  for (let k = weeks; k >= 1; k--) history.push({ id: uid(), date: addDays(t, -7 * k).toISOString(), amount: weekly, kind: 'Weekly save' })
  return {
    balance: weekly * weeks,
    target: 5000,
    weekly,
    history,
    autopay: { on: true, amount: weekly, weekday: 'Sunday' },
  }
}

export function sampleCredit() {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const history = months.map((m, i) => ({ id: m, month: m, status: i === 2 ? 'late-error' : 'ontime' }))
  return {
    score: 712,
    reviewDone: false,
    reviewDate: null,
    disputeStatus: 'none',
    history,
    accounts: [
      { id: 'a1', name: 'Bike loan (ending 4821)', says: 'Paid 31 days late in March', ok: false, note: 'Your bank shows payment on 11 March, a day before the due date.' },
      { id: 'a2', name: 'Credit card (ending 7710)', says: 'Paid on time for the last 12 months', ok: true },
      { id: 'a3', name: 'Phone loan (ending 0932)', says: 'Closed, no dues', ok: true },
    ],
  }
}

export function newUserData(profile, incomeRange) {
  const range = INCOME_RANGES.find((r) => r.id === incomeRange) || INCOME_RANGES[2]
  const weekly = range.weekly
  const scale = weekly / 4800
  return {
    profile,
    consent: { given: true, bank: true, credit: true, date: new Date().toISOString() },
    finance: { balance: Math.round((2000 * scale) / 100) * 100, dailySpend: Math.round((200 * scale) / 10) * 10, weeklyIncome: weekly, paydayDay: 7 },
    bills: sampleBills(Math.max(0.5, Math.min(1.6, scale))).map((b, i) => (i === 0 ? { ...b, amount: Math.round((3200 * Math.max(0.5, Math.min(1.6, scale))) / 10) * 10 } : b)),
    incomeHistory: sampleHistory(weekly),
    fund: sampleFund(Math.round((200 * scale) / 50) * 50 || 50, 11),
    credit: sampleCredit(),
    alertsRead: {},
    paid: {},
    plan: null,
  }
}

export function ravi() {
  const profile = { name: 'Ravi Kumar', email: 'ravi@demo.payrhythm', mobile: '9876543210', occupation: 'Delivery Partner', incomeRange: 'r3', language: 'en' }
  return newUserData(profile, 'r3')
}
