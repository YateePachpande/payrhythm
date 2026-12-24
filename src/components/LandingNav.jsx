import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Logo, Button } from './ui'
import { go } from '../lib/router'
import { useStore } from '../lib/store'

export const scrollToId = (id) => {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function LandingNav({ onLanding = true }) {
  const [open, setOpen] = useState(false)
  const { email } = useStore()
  const link = (label, id) => (
    <button
      key={id}
      type="button"
      className="rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white"
      onClick={() => {
        setOpen(false)
        if (onLanding) scrollToId(id)
        else {
          go('')
          setTimeout(() => scrollToId(id), 80)
        }
      }}
    >
      {label}
    </button>
  )
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy-900/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <button type="button" onClick={() => go('')} aria-label="PayRhythm home"><Logo dark /></button>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {link('Problem', 'problem')}
          {link('Solution', 'solution')}
          {link('How it works', 'how')}
          {link('Features', 'features')}
          {link('The model', 'model')}
          {link('Try Ravi’s demo', 'try')}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {email ? (
            <Button size="sm" onClick={() => go('app-dashboard')}>Open dashboard</Button>
          ) : (
            <>
              <Button size="sm" variant="light" onClick={() => go('login')}>Log in</Button>
              <Button size="sm" onClick={() => go('signup')}>Get Started</Button>
            </>
          )}
        </div>
        <button type="button" className="rounded-lg p-2 text-white md:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="border-t border-white/10 bg-navy-900 px-4 pb-4 md:hidden">
          <div className="flex flex-col py-2">
            {link('Problem', 'problem')}
            {link('Solution', 'solution')}
            {link('How it works', 'how')}
            {link('Features', 'features')}
            {link('The model', 'model')}
            {link('Try Ravi’s demo', 'try')}
          </div>
          <div className="flex gap-2">
            {email ? (
              <Button className="flex-1" onClick={() => go('app-dashboard')}>Open dashboard</Button>
            ) : (
              <>
                <Button className="flex-1" variant="light" onClick={() => go('login')}>Log in</Button>
                <Button className="flex-1" onClick={() => go('signup')}>Get Started</Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
