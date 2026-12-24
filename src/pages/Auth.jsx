import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, BadgeCheck, CheckCircle2, Eye, EyeOff, Landmark, LockKeyhole, ShieldCheck, UserRound } from 'lucide-react'
import { Badge, Button, Callout, Card, Field, Input, Logo, Progress, Select, Toggle, cx } from '../components/ui'
import { INCOME_RANGES, LANGUAGES, OCCUPATIONS } from '../lib/data'
import { validEmail, validMobile } from '../lib/format'
import { go } from '../lib/router'
import { useStore } from '../lib/store'

function Shell({ title, sub, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-navy-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(70% 50% at 100% 0%, rgba(20,176,154,.4), transparent 70%), radial-gradient(50% 50% at 0% 100%, rgba(45,90,168,.5), transparent 70%)' }} />
        <button type="button" className="relative w-fit" onClick={() => go('')} aria-label="PayRhythm home"><Logo dark size={38} /></button>
        <div className="relative">
          <h2 className="max-w-md text-4xl font-extrabold leading-tight">Make your bills match the days you get paid.</h2>
          <ul className="mt-8 space-y-4 text-white/80">
            {['See a clear chance of a shortfall before every bill', 'Get alerts 5 days and 1 day before a due date', 'Build a safety fund of ₹200 a week', 'Check your credit record every month'].map((t) => (
              <li key={t} className="flex gap-3"><CheckCircle2 size={20} className="mt-0.5 shrink-0 text-teal-300" />{t}</li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-white/50">Prototype with simulated data. No real bank or credit bureau is connected.</p>
      </div>
      <div className="flex flex-col bg-paper px-5 py-8 sm:px-10">
        <div className="mb-8 flex items-center justify-between lg:hidden">
          <button type="button" onClick={() => go('')} aria-label="PayRhythm home"><Logo /></button>
        </div>
        <button type="button" onClick={() => go('')} className="mb-6 hidden w-fit items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-navy-800 lg:inline-flex"><ArrowLeft size={16} /> Back to home</button>
        <div className="m-auto w-full max-w-md animate-rise">
          <h1 className="text-3xl font-bold text-navy-800">{title}</h1>
          <p className="mt-1.5 text-ink-soft">{sub}</p>
          <div className="mt-6">{children}</div>
          <div className="mt-6 text-center text-sm text-ink-soft">{footer}</div>
        </div>
      </div>
    </div>
  )
}

function PasswordInput({ id, value, onChange, invalid, autoComplete }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <Input id={id} type={show ? 'text' : 'password'} value={value} onChange={onChange} invalid={invalid} autoComplete={autoComplete} className="pr-11" />
      <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-mute hover:bg-slate-100">
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  )
}

export function Signup() {
  const { signUp, loginDemo, toast } = useStore()
  const [f, setF] = useState({ name: '', email: '', mobile: '', password: '' })
  const [err, setErr] = useState({})
  const [top, setTop] = useState('')
  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e.target.value }))
  const submit = (e) => {
    e.preventDefault()
    const x = {}
    if (f.name.trim().length < 2) x.name = 'Please enter your full name.'
    if (!validEmail(f.email.trim())) x.email = 'Please enter a valid email, like name@example.com.'
    if (!validMobile(f.mobile)) x.mobile = 'Enter a 10 digit Indian mobile number starting with 6, 7, 8 or 9.'
    if (f.password.length < 6) x.password = 'Use at least 6 characters.'
    setErr(x)
    if (Object.keys(x).length) return
    const r = signUp(f)
    if (!r.ok) return setTop(r.error)
    toast('Account created. Let’s set things up.')
    go('onboarding')
  }
  return (
    <Shell
      title="Create your account"
      sub="It takes about two minutes. Everything you see afterwards uses sample data."
      footer={<>Already have an account? <button type="button" className="font-semibold text-teal-700 hover:underline" onClick={() => go('login')}>Log in</button></>}
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {top && <Callout tone="bad">{top}</Callout>}
        <Field label="Full name" htmlFor="su-name" error={err.name}><Input id="su-name" value={f.name} onChange={set('name')} invalid={!!err.name} autoComplete="name" placeholder="Ravi Kumar" /></Field>
        <Field label="Email" htmlFor="su-email" error={err.email}><Input id="su-email" type="email" value={f.email} onChange={set('email')} invalid={!!err.email} autoComplete="email" placeholder="ravi@example.com" /></Field>
        <Field label="Mobile number" htmlFor="su-mob" error={err.mobile} hint="We would send alerts to this number.">
          <div className="flex gap-2"><span className="grid place-items-center rounded-xl border border-paper-line bg-slate-50 px-3 text-sm font-semibold text-ink-soft">+91</span>
            <Input id="su-mob" inputMode="numeric" maxLength={10} value={f.mobile} onChange={(e) => setF((o) => ({ ...o, mobile: e.target.value.replace(/\D/g, '') }))} invalid={!!err.mobile} autoComplete="tel-national" placeholder="9876543210" /></div>
        </Field>
        <Field label="Password" htmlFor="su-pass" error={err.password} hint="Demo only. Please do not use a real password.">
          <PasswordInput id="su-pass" value={f.password} onChange={set('password')} invalid={!!err.password} autoComplete="new-password" />
        </Field>
        <Button type="submit" size="lg" className="w-full" icon={ArrowRight}>Create account</Button>
        <Button variant="ghost" className="w-full" onClick={() => { loginDemo(); go('app-dashboard') }}>Skip and open Ravi’s demo account</Button>
      </form>
    </Shell>
  )
}

export function Login() {
  const { login, loginDemo, toast } = useStore()
  const [f, setF] = useState({ email: '', password: '' })
  const [err, setErr] = useState({})
  const [top, setTop] = useState('')
  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e.target.value }))
  const submit = (e) => {
    e.preventDefault()
    const x = {}
    if (!validEmail(f.email.trim())) x.email = 'Please enter a valid email.'
    if (!f.password) x.password = 'Please enter your password.'
    setErr(x)
    setTop('')
    if (Object.keys(x).length) return
    const r = login(f.email, f.password)
    if (!r.ok) return setTop(r.error)
    toast('Welcome back.')
    go(r.onboarded ? 'app-dashboard' : 'onboarding')
  }
  return (
    <Shell
      title="Welcome back"
      sub="Log in to see your forecast."
      footer={<>New to PayRhythm? <button type="button" className="font-semibold text-teal-700 hover:underline" onClick={() => go('signup')}>Create an account</button></>}
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {top && <Callout tone="bad">{top}</Callout>}
        <Field label="Email" htmlFor="li-email" error={err.email}><Input id="li-email" type="email" value={f.email} onChange={set('email')} invalid={!!err.email} autoComplete="email" /></Field>
        <Field label="Password" htmlFor="li-pass" error={err.password}><PasswordInput id="li-pass" value={f.password} onChange={set('password')} invalid={!!err.password} autoComplete="current-password" /></Field>
        <Button type="submit" size="lg" className="w-full" icon={ArrowRight}>Log in</Button>
        <div className="relative py-1 text-center text-xs text-ink-mute"><span className="relative z-10 bg-paper px-2">or</span><span className="absolute inset-x-0 top-1/2 border-t border-paper-line" /></div>
        <Button variant="dark" className="w-full" icon={UserRound} onClick={() => { loginDemo(); toast('Opened Ravi’s demo account.'); go('app-dashboard') }}>Continue with Ravi’s demo account</Button>
      </form>
    </Shell>
  )
}

export function Onboarding() {
  const { data, updateData, completeOnboarding, toast, email } = useStore()
  const [step, setStep] = useState(0)
  const [p, setP] = useState({ occupation: 'Delivery Partner', incomeRange: 'r3', language: 'en' })
  const [consent, setConsent] = useState({ bank: true, credit: true, agree: false })
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(0)
  const set = (k) => (e) => setP((o) => ({ ...o, [k]: e.target.value }))

  useEffect(() => {
    if (step !== 2) return
    setLoading(0)
    const t = setInterval(() => setLoading((v) => Math.min(100, v + 8)), 120)
    return () => clearInterval(t)
  }, [step])
  useEffect(() => {
    if (step === 2 && loading >= 100) {
      const t = setTimeout(() => {
        completeOnboarding({ ...data.profile, ...p }, p.incomeRange)
        updateData((d) => ({ ...d, consent: { given: true, bank: consent.bank, credit: consent.credit, date: new Date().toISOString() } }))
        toast('Your sample dashboard is ready.')
        go('app-dashboard')
      }, 400)
      return () => clearTimeout(t)
    }
  }, [loading, step])

  if (!data) return null
  const steps = ['About you', 'Your permission', 'Setting up']
  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-paper-line bg-white"><div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3"><Logo /><span className="text-sm text-ink-soft">Hi, {data.profile.name.split(' ')[0]}</span></div></header>
      <main className="mx-auto max-w-3xl px-4 py-8">
        <ol className="mb-6 flex items-center gap-2" aria-label="Progress">
          {steps.map((s, i) => (
            <li key={s} className="flex flex-1 items-center gap-2">
              <span className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold', i <= step ? 'bg-teal-400 text-navy-950' : 'bg-slate-200 text-ink-mute')}>{i < step ? <BadgeCheck size={18} /> : i + 1}</span>
              <span className={cx('hidden text-sm font-semibold sm:block', i === step ? 'text-navy-800' : 'text-ink-mute')}>{s}</span>
              {i < steps.length - 1 && <span className={cx('h-0.5 flex-1 rounded', i < step ? 'bg-teal-400' : 'bg-slate-200')} />}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <Card className="animate-rise p-6 sm:p-8">
            <h1 className="text-2xl font-bold text-navy-800">Tell us a little about you</h1>
            <p className="mt-1 text-ink-soft">This helps us choose the right sample numbers for your forecast.</p>
            <div className="mt-6 space-y-5">
              <Field label="What work do you do?" htmlFor="ob-occ">
                <Select id="ob-occ" value={p.occupation} onChange={set('occupation')}>{OCCUPATIONS.map((o) => <option key={o}>{o}</option>)}</Select>
              </Field>
              <Field label="Your income in a month, roughly" htmlFor="ob-inc">
                <Select id="ob-inc" value={p.incomeRange} onChange={set('incomeRange')}>{INCOME_RANGES.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</Select>
              </Field>
              <Field label="Language for alerts" htmlFor="ob-lang">
                <Select id="ob-lang" value={p.language} onChange={set('language')}>{LANGUAGES.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</Select>
              </Field>
            </div>
            <div className="mt-8 flex justify-end"><Button size="lg" icon={ArrowRight} onClick={() => setStep(1)}>Continue</Button></div>
          </Card>
        )}

        {step === 1 && (
          <Card className="animate-rise p-6 sm:p-8">
            <h1 className="text-2xl font-bold text-navy-800">Your permission, in plain words</h1>
            <p className="mt-1 text-ink-soft">PayRhythm needs to see some financial information to warn you in time. You decide what to share.</p>
            <div className="mt-6 space-y-3">
              {[
                { k: 'bank', icon: Landmark, t: 'Bank records', d: 'We read when money comes in and goes out. This is how we learn your pay days and spending. We never see your bank password and we cannot move your money.' },
                { k: 'credit', icon: ShieldCheck, t: 'Credit record', d: 'We read your credit record once a month to check for mistakes, like a payment marked late when it was on time.' },
              ].map((c) => (
                <div key={c.k} className="flex items-start gap-3 rounded-xl border border-paper-line p-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy-800 text-teal-300"><c.icon size={20} /></span>
                  <div className="min-w-0 flex-1"><p className="font-semibold text-navy-800">{c.t}</p><p className="mt-0.5 text-sm text-ink-soft">{c.d}</p></div>
                  <Toggle checked={consent[c.k]} onChange={(v) => setConsent((o) => ({ ...o, [c.k]: v }))} label={c.t} />
                </div>
              ))}
            </div>
            <div className="mt-4"><Callout tone="ok" icon={LockKeyhole} title="You are in control">You can take back your permission at any time in Settings. We then stop reading your data.</Callout></div>
            <div className="mt-3"><Callout tone="info">This is a prototype. It uses <b>sample data</b>, not your real bank or credit information, and no real bank is connected.</Callout></div>
            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl bg-slate-50 p-4">
              <input id="ob-agree" type="checkbox" className="mt-1 h-5 w-5 accent-teal-500" checked={consent.agree} onChange={(e) => { setConsent((o) => ({ ...o, agree: e.target.checked })); setErr('') }} />
              <span className="text-sm text-navy-800">I understand what PayRhythm reads and why. I give my permission for the items switched on above, and I know I can withdraw it at any time.</span>
            </label>
            {err && <p role="alert" className="mt-2 text-sm font-medium text-red-600">{err}</p>}
            <div className="mt-8 flex justify-between gap-3">
              <Button variant="ghost" icon={ArrowLeft} onClick={() => setStep(0)}>Back</Button>
              <Button size="lg" icon={ArrowRight} onClick={() => (consent.agree ? (setErr(''), setStep(2)) : setErr('Please tick the box to give your permission and continue.'))}>I agree and continue</Button>
            </div>
          </Card>
        )}

        {step === 2 && (
          <Card className="animate-rise p-8 text-center">
            <Badge tone="sky">Sample data</Badge>
            <h1 className="mt-3 text-2xl font-bold text-navy-800">Setting up your sample dashboard</h1>
            <p className="mx-auto mt-1 max-w-md text-ink-soft">We are creating realistic sample bills and 12 weeks of income so you can try every feature.</p>
            <div className="mx-auto mt-8 max-w-md"><Progress value={loading} /></div>
            <ul className="mx-auto mt-6 max-w-sm space-y-2 text-left text-sm">
              {[['Reading sample bank records', 25], ['Learning your pay pattern', 55], ['Running 1,000 possible weeks', 85], ['Preparing your dashboard', 100]].map(([t, at]) => (
                <li key={t} className={cx('flex items-center gap-2 transition', loading >= at ? 'text-navy-800' : 'text-ink-mute')}>
                  <CheckCircle2 size={18} className={loading >= at ? 'text-teal-500' : 'text-slate-300'} /> {t}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </main>
    </div>
  )
}
