import { useEffect } from 'react'
import { ShieldOff } from 'lucide-react'
import AppShell from './components/AppShell'
import LandingNav from './components/LandingNav'
import TryDemo from './components/TryDemo'
import { Button, Toasts } from './components/ui'
import { APP_ROUTES, go, useRoute } from './lib/router'
import { useStore } from './lib/store'
import Landing from './pages/Landing'
import { Login, Onboarding, Signup } from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Income from './pages/Income'
import Payments from './pages/Payments'
import Planner from './pages/Planner'
import Alerts from './pages/Alerts'
import Fund from './pages/Fund'
import Credit from './pages/Credit'
import Prefs from './pages/Prefs'

const PAGES = {
  'app-dashboard': Dashboard,
  'app-income': Income,
  'app-payments': Payments,
  'app-planner': Planner,
  'app-alerts': Alerts,
  'app-fund': Fund,
  'app-credit': Credit,
  'app-prefs': Prefs,
}

function BankOffBanner() {
  const { updateData, toast } = useStore()
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
      <span className="flex items-center gap-2"><ShieldOff size={18} /> You withdrew permission for bank records. PayRhythm is not reading new data, so forecasts use your last saved numbers.</span>
      <Button size="sm" variant="dark" onClick={() => { updateData((d) => ({ ...d, consent: { ...d.consent, bank: true } })); toast('Bank records permission is on.') }}>Turn it on</Button>
    </div>
  )
}

export default function App() {
  const route = useRoute()
  const { email, data } = useStore()
  const isApp = APP_ROUTES.includes(route)
  const needsLogin = isApp || route === 'onboarding'
  const signedIn = !!(email && data)

  // Route guards
  useEffect(() => {
    if (needsLogin && !signedIn) go('login')
    else if (isApp && signedIn && data.onboarded === false) go('onboarding')
    else if ((route === 'login' || route === 'signup') && signedIn) go(data.onboarded === false ? 'onboarding' : 'app-dashboard')
  }, [route, signedIn, data && data.onboarded])

  useEffect(() => { window.scrollTo({ top: 0 }) }, [route])

  let view
  if (needsLogin && !signedIn) view = null
  else if (route === 'login') view = <Login />
  else if (route === 'signup') view = <Signup />
  else if (route === 'onboarding') view = <Onboarding />
  else if (route === 'try') view = (<div className="min-h-screen bg-paper"><LandingNav onLanding={false} /><div className="mx-auto max-w-6xl px-4 py-12"><TryDemo id="try-page" /></div></div>)
  else if (isApp) {
    const Page = PAGES[route]
    view = (
      <AppShell route={route}>
        {data.consent && data.consent.bank === false && <BankOffBanner />}
        <Page />
      </AppShell>
    )
  } else view = <Landing />

  return (
    <>
      {view}
      <Toasts />
    </>
  )
}
