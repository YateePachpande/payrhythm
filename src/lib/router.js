import { useEffect, useState } from 'react'

// Hash routes use plain names only (no slashes), so they also work inside a hosted page.
export const APP_ROUTES = ['app-dashboard', 'app-income', 'app-payments', 'app-planner', 'app-alerts', 'app-fund', 'app-credit', 'app-prefs']
export const PUBLIC_ROUTES = ['', 'login', 'signup', 'onboarding', 'try']

const read = () => {
  const h = (typeof location !== 'undefined' ? location.hash : '').replace(/^#/, '')
  return [...APP_ROUTES, ...PUBLIC_ROUTES].includes(h) ? h : ''
}

export function go(route) {
  if (route === '') {
    history.replaceState(null, '', location.pathname + location.search)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  } else {
    location.hash = route
  }
  window.scrollTo({ top: 0 })
}

export function useRoute() {
  const [route, setRoute] = useState(read())
  useEffect(() => {
    const f = () => setRoute(read())
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return route
}
