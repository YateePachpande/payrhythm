import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { newUserData, ravi } from './data'
import { simulate } from './engine'
import { uid, weakHash } from './format'

const KEY = 'payrhythm.v1'
const Ctx = createContext(null)

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw)
      if (s && s.accounts && s.data) return s
    }
  } catch (e) { /* storage may be blocked: the app still works for this visit */ }
  return { accounts: {}, session: null, data: {} }
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(load)
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch (e) { /* ignore */ }
  }, [state])

  const toast = useCallback((msg, tone = 'ok') => {
    const id = uid()
    setToasts((t) => [...t, { id, msg, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600)
  }, [])

  const email = state.session
  const data = email ? state.data[email] : null

  const updateData = useCallback((fn) => {
    setState((s) => {
      if (!s.session) return s
      const cur = s.data[s.session]
      const next = typeof fn === 'function' ? fn(cur) : { ...cur, ...fn }
      return { ...s, data: { ...s.data, [s.session]: next } }
    })
  }, [])

  const actions = useMemo(
    () => ({
      signUp(form) {
        const key = form.email.trim().toLowerCase()
        if (state.accounts[key]) return { ok: false, error: 'An account with this email already exists. Please log in.' }
        setState((s) => ({
          ...s,
          accounts: { ...s.accounts, [key]: { email: key, name: form.name.trim(), mobile: form.mobile, pass: weakHash(form.password) } },
          session: key,
          data: {
            ...s.data,
            [key]: { ...newUserData({ name: form.name.trim(), email: key, mobile: form.mobile, occupation: 'Delivery Partner', incomeRange: 'r3', language: 'en' }, 'r3'), onboarded: false, consent: { given: false } },
          },
        }))
        return { ok: true }
      },
      login(emailIn, password) {
        const key = emailIn.trim().toLowerCase()
        const acc = state.accounts[key]
        if (!acc) return { ok: false, error: 'We could not find an account with this email. Please sign up first.' }
        if (acc.pass !== weakHash(password)) return { ok: false, error: 'That password does not match. Please try again.' }
        setState((s) => ({ ...s, session: key }))
        return { ok: true, onboarded: state.data[key] ? state.data[key].onboarded !== false : true }
      },
      loginDemo() {
        const key = 'ravi@demo.payrhythm'
        setState((s) => ({
          ...s,
          accounts: { ...s.accounts, [key]: { email: key, name: 'Ravi Kumar', mobile: '9876543210', pass: weakHash('demo123') } },
          session: key,
          data: { ...s.data, [key]: s.data[key] || ravi() },
        }))
      },
      logout() {
        setState((s) => ({ ...s, session: null }))
      },
      completeOnboarding(profile, incomeRange) {
        setState((s) => {
          const cur = s.data[s.session]
          const fresh = newUserData(profile, incomeRange)
          return { ...s, data: { ...s.data, [s.session]: { ...fresh, onboarded: true, consent: { given: true, bank: true, credit: true, date: new Date().toISOString() } } } }
        })
      },
      resetDemo() {
        setState((s) => {
          const cur = s.data[s.session]
          const fresh = newUserData(cur.profile, cur.profile.incomeRange || 'r3')
          return { ...s, data: { ...s.data, [s.session]: { ...fresh, onboarded: true, consent: cur.consent } } }
        })
      },
      deleteAccount() {
        setState((s) => {
          const accounts = { ...s.accounts }
          const d = { ...s.data }
          delete accounts[s.session]
          delete d[s.session]
          return { accounts, data: d, session: null }
        })
      },
    }),
    [state.accounts, state.data],
  )

  const value = { state, data, email, updateData, toast, toasts, ...actions }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)

// The prediction for the signed-in user. Re-runs whenever their numbers change.
export function useModel() {
  const { data } = useStore()
  return useMemo(() => {
    if (!data) return null
    const f = data.finance
    const open = data.bills.filter((b) => !data.paid[b.id])
    const history = data.incomeHistory.slice(-12).map((h) => ({ amount: h.amount, delay: h.delay }))
    const fundOn = data.consent && data.consent.bank !== false
    const sim = simulate({
      balance: f.balance,
      dailySpend: f.dailySpend,
      weeklyIncome: f.weeklyIncome,
      paydayDay: f.paydayDay,
      history,
      bills: open,
      fund: data.fund.balance,
    })
    return { sim, open, enabled: fundOn }
  }, [data])
}
