import { ArrowRight, BellRing, CalendarClock, FileSearch, HandCoins, HeartHandshake, LineChart, ListChecks, PiggyBank, Radar, ShieldCheck, Smartphone, Sparkles, TrendingUp, Wallet } from 'lucide-react'
import LandingNav, { scrollToId } from '../components/LandingNav'
import RhythmStrip from '../components/RhythmStrip'
import ModelExplainer from '../components/ModelExplainer'
import TryDemo from '../components/TryDemo'
import { Badge, Button, Card, Logo } from '../components/ui'
import { go } from '../lib/router'
import { useStore } from '../lib/store'

const SOLUTION = [
  { icon: Radar, t: 'Predict', d: 'We learn when you usually get paid and check if you will have enough for each bill.' },
  { icon: BellRing, t: 'Alert', d: 'You get a warning 5 days and again 1 day before a bill, if money may run short.' },
  { icon: CalendarClock, t: 'Adjust', d: 'We help you ask the lender for a due date just after payday. The lender decides.' },
  { icon: ShieldCheck, t: 'Protect', d: 'Small automatic savings build a safety fund. We also check your credit record for mistakes.' },
]
const STEPS = [
  { n: '01', t: 'Ask', d: 'We explain what data we use and why. You choose what to share, and you can take your permission back at any time.' },
  { n: '02', t: 'Collect', d: 'With your permission, bank records and your credit record come through trusted partners.' },
  { n: '03', t: 'Predict', d: 'The hybrid model finds your usual pay days and amounts, then checks if you may run short before a due date.' },
  { n: '04', t: 'Help', d: 'You get alerts, a plan for which bill to pay first, and help to ask for a new due date.' },
  { n: '05', t: 'Protect', d: 'Small transfers build a safety fund. Each month we check your credit record for mistakes.' },
]
const FEATURES = [
  { icon: LineChart, t: 'Income pattern', d: 'See when your money really arrives and when the next payday is likely.' },
  { icon: Radar, t: 'Payment prediction', d: 'A clear chance of a shortfall for every bill, in green, yellow or red.' },
  { icon: BellRing, t: 'Smart alerts', d: 'Early warnings by app, WhatsApp, SMS or voice, in your language.' },
  { icon: ListChecks, t: 'Payment planner', d: 'Which bill to pay first when money is short, and a ready letter to your lender.' },
  { icon: PiggyBank, t: 'Safety fund', d: 'Save ₹200 a week and watch a small cushion grow.' },
  { icon: FileSearch, t: 'Credit health', d: 'A monthly look at your credit record, with mistakes flagged.' },
]
const BENEFITS = [
  { icon: HandCoins, t: 'Fewer late fees', d: 'Early warnings give you time to act before a payment is missed.' },
  { icon: TrendingUp, t: 'A healthier credit record', d: 'On-time payment is the biggest factor in a credit score, so fewer missed payments protect it.' },
  { icon: HeartHandshake, t: 'Less stress', d: 'You always know which bill is coming and whether you are ready.' },
  { icon: Wallet, t: 'A cushion for bad weeks', d: 'A safety fund covers the gap when income comes late.' },
]

export default function Landing() {
  const { email, loginDemo } = useStore()
  const start = () => go(email ? 'app-dashboard' : 'signup')
  return (
    <div className="bg-white">
      <LandingNav />
      {/* HERO */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div className="pointer-events-none absolute inset-0 opacity-60" style={{ background: 'radial-gradient(60% 50% at 80% 0%, rgba(20,176,154,.35), transparent 70%), radial-gradient(50% 50% at 0% 100%, rgba(45,90,168,.45), transparent 70%)' }} />
        <div className="pointer-events-none absolute inset-0 opacity-[.07]" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-14 md:pt-20 lg:grid-cols-2 lg:items-center">
          <div className="animate-rise">
            <span className="mb-5 inline-block"><Logo dark size={40} /></span>
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
              Your payday is unpredictable. <span className="text-teal-300">Your payments don’t have to be.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/75">
              PayRhythm helps your bills match the days you get paid. It learns your income pattern, warns you before money runs short, and helps you protect your credit record.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button size="lg" icon={ArrowRight} onClick={start}>Get Started</Button>
              <Button size="lg" variant="light" onClick={() => scrollToId('how')}>See How It Works</Button>
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm text-white/55"><Smartphone size={16} /> Made for gig workers, delivery partners, freelancers and the self-employed.</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/[.04] p-4 shadow-glow backdrop-blur sm:p-6 animate-rise" style={{ animationDelay: '120ms' }}>
            <RhythmStrip dark />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-24 px-4 py-20">
        {/* PROBLEM */}
        <section id="problem" className="scroll-mt-20">
          <div className="max-w-2xl">
            <Badge tone="red">The problem</Badge>
            <h2 className="mt-3 text-3xl font-bold text-navy-800">Bills are due on fixed dates. Income is not.</h2>
            <p className="mt-2 text-ink-soft">Many people are paid on uneven days. A loan EMI or card bill does not wait. One missed payment brings a late fee and can be reported to credit bureaus.</p>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              ['119 million', 'of 277 million credit users checked their credit information, so most people never see mistakes or warnings.', 'TransUnion CIBIL (2024)'],
              ['7.7 → 23.5 million', 'gig workers in India, from 2020-21 to the estimate for 2029-30. A fast-growing group with irregular pay.', 'NITI Aayog (2022)'],
              ['88.4%', 'of India’s workers are in informal work, where steady monthly pay is far less common.', 'PLFS 2023-24'],
            ].map(([n, d, s]) => (
              <Card key={n} className="relative overflow-hidden">
                <p className="font-display text-3xl font-bold text-navy-800">{n}</p>
                <p className="mt-2 text-[0.95rem] text-ink-soft">{d}</p>
                <p className="mt-3 text-xs font-medium text-ink-mute">Source: {s}</p>
              </Card>
            ))}
          </div>
          <p className="mt-4 text-sm text-ink-mute">No study has yet measured how many missed payments come from income timing. A pilot would test this.</p>
        </section>

        {/* SOLUTION */}
        <section id="solution" className="scroll-mt-20">
          <div className="max-w-2xl">
            <Badge tone="teal">The solution</Badge>
            <h2 className="mt-3 text-3xl font-bold text-navy-800">Predict, alert, adjust and protect.</h2>
            <p className="mt-2 text-ink-soft">PayRhythm helps your bills match your pay days. We promise fewer missed payments, not a fixed credit score.</p>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SOLUTION.map((s, i) => (
              <Card key={s.t} className="group transition hover:-translate-y-1 hover:shadow-glow">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-navy-800 text-teal-300 transition group-hover:bg-teal-400 group-hover:text-navy-950"><s.icon size={24} /></span>
                <p className="mt-4 font-display text-xs font-bold text-teal-600">0{i + 1}</p>
                <h3 className="text-xl font-bold text-navy-800">{s.t}</h3>
                <p className="mt-1.5 text-[0.95rem] text-ink-soft">{s.d}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* HOW */}
        <section id="how" className="scroll-mt-20">
          <div className="max-w-2xl">
            <Badge tone="navy">How it works</Badge>
            <h2 className="mt-3 text-3xl font-bold text-navy-800">Five simple steps</h2>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-5">
            {STEPS.map((s) => (
              <div key={s.n} className="relative rounded-2xl bg-navy-800 p-5 text-white">
                <span className="font-display text-3xl font-extrabold text-teal-300/90">{s.n}</span>
                <h3 className="mt-2 text-lg font-bold">{s.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/75">{s.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="scroll-mt-20">
          <div className="max-w-2xl">
            <Badge tone="teal">Key features</Badge>
            <h2 className="mt-3 text-3xl font-bold text-navy-800">Everything you need to pay on time</h2>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <Card key={f.t} className="flex gap-4 transition hover:-translate-y-0.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-600"><f.icon size={22} /></span>
                <div><h3 className="font-bold text-navy-800">{f.t}</h3><p className="mt-1 text-[0.95rem] text-ink-soft">{f.d}</p></div>
              </Card>
            ))}
          </div>
        </section>

        {/* BENEFITS */}
        <section id="benefits" className="scroll-mt-20 rounded-3xl bg-navy-900 p-6 text-white sm:p-10">
          <div className="max-w-2xl">
            <Badge tone="teal">Why it matters</Badge>
            <h2 className="mt-3 text-3xl font-bold">The benefits of never missing a payment</h2>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {BENEFITS.map((b) => (
              <div key={b.t} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[.05] p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-teal-400 text-navy-950"><b.icon size={22} /></span>
                <div><h3 className="font-bold">{b.t}</h3><p className="mt-1 text-sm text-white/75">{b.d}</p></div>
              </div>
            ))}
          </div>
        </section>

        <ModelExplainer />
        <TryDemo />

        {/* CTA */}
        <section className="rounded-3xl bg-gradient-to-br from-navy-800 to-navy-600 p-8 text-center text-white sm:p-14">
          <Sparkles className="mx-auto text-teal-300" size={30} />
          <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-bold sm:text-4xl">Let your payments follow your payday.</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/75">Create a free demo account and see your own forecast in under two minutes. It uses sample data, so there is nothing to connect.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button size="lg" icon={ArrowRight} onClick={start}>Get Started</Button>
            <Button size="lg" variant="light" onClick={() => { loginDemo(); go('app-dashboard') }}>Explore Ravi’s demo account</Button>
          </div>
        </section>
      </div>

      <footer className="border-t border-paper-line bg-paper">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-ink-soft md:flex-row md:items-center md:justify-between">
          <Logo />
          <p className="max-w-2xl">PayRhythm is a project prototype. All financial data, credit scores and results shown are simulated. It does not connect to any bank or credit bureau, move real money, or guarantee a change in your credit score. Lenders decide on any change to a due date.</p>
        </div>
      </footer>
    </div>
  )
}
