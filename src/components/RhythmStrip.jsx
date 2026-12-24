import { useState } from 'react'
import { Segmented } from './ui'

const INCOME = [
  { day: 7, amt: '₹4,800' },
  { day: 15, amt: '₹4,600' },
  { day: 22, amt: '₹5,100' },
  { day: 28, amt: '₹4,700' },
]
const BILLS = [
  { name: 'Loan EMI', day: 5, to: 10, bad: 'high' },
  { name: 'Card bill', day: 12, to: 18, bad: 'caution' },
  { name: 'Rent', day: 19, to: 24, bad: 'caution' },
]
const COL = { high: '#F87171', caution: '#FBBF24', safe: '#34D399' }

// Landing-page illustration: income lands on uneven days, bills sit on fixed days,
// and PayRhythm moves the due dates to just after payday.
export default function RhythmStrip({ dark = true }) {
  const [mode, setMode] = useState('before')
  const W = 720, H = 250, L = 24, R = 24
  const X = (d) => L + ((W - L - R) * (d - 1)) / 29
  const after = mode === 'after'
  const txt = dark ? '#B6C5E3' : '#51627A'
  return (
    <div className="w-full">
      <div className="mb-3 flex justify-center">
        <Segmented
          label="Show bills"
          value={mode}
          onChange={setMode}
          options={[{ id: 'before', label: 'Without PayRhythm' }, { id: 'after', label: 'With PayRhythm' }]}
        />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="A 30 day timeline. Income arrives on uneven days. Bills have fixed due dates. PayRhythm moves the due dates to just after payday.">
        <line x1={L} x2={W - R} y1={130} y2={130} stroke={dark ? '#2D4A7C' : '#C8D3E6'} strokeWidth="2" />
        {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => (
          <g key={d}>
            <line x1={X(d)} x2={X(d)} y1={126} y2={134} stroke={dark ? '#3A5A93' : '#C8D3E6'} />
            {d % 5 === 0 || d === 1 ? <text x={X(d)} y={150} textAnchor="middle" fontSize="11" fill={txt}>{d}</text> : null}
          </g>
        ))}
        <text x={W / 2} y={168} textAnchor="middle" fontSize="11" fill={txt}>Day of the month</text>
        {INCOME.map((p, i) => (
          <g key={p.day} className="animate-rise" style={{ animationDelay: i * 120 + 'ms' }}>
            <line x1={X(p.day)} x2={X(p.day)} y1={36} y2={124} stroke="#5EDCC6" strokeWidth="2.5" strokeDasharray="3 4" />
            <circle cx={X(p.day)} cy={36} r="13" fill="#5EDCC6" />
            <text x={X(p.day)} y={40} textAnchor="middle" fontSize="12" fontWeight="700" fill="#081530">₹</text>
            <text x={X(p.day)} y={16} textAnchor="middle" fontSize="12" fontWeight="600" fill="#9AEBDB">{p.amt}</text>
          </g>
        ))}
        {BILLS.map((b) => {
          const day = after ? b.to : b.day
          const c = after ? COL.safe : COL[b.bad]
          return (
            <g key={b.name} style={{ transform: `translateX(${X(day)}px)`, transition: 'transform .8s cubic-bezier(.2,.7,.2,1)' }}>
              <line x1={0} x2={0} y1={136} y2={196} stroke={c} strokeWidth="2.5" style={{ transition: 'stroke .6s' }} />
              <rect x={-38} y={196} width={76} height={26} rx={8} fill={c} style={{ transition: 'fill .6s' }} />
              <text x={0} y={213} textAnchor="middle" fontSize="12" fontWeight="700" fill="#081530">{b.name}</text>
              <text x={0} y={238} textAnchor="middle" fontSize="11" fill={txt}>Day {day}</text>
            </g>
          )
        })}
      </svg>
      <p className="mt-1 text-center text-sm" style={{ color: txt }}>
        {after
          ? 'Due dates sit just after payday. Money is there when each bill arrives.'
          : 'Money arrives on uneven days, but bills do not wait. The red and yellow bills are at risk.'}
      </p>
    </div>
  )
}
