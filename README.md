# PayRhythm

**PayRhythm helps your bills match the days you get paid.**

PayRhythm helps improve a credit score by preventing missed payments, because on-time payment is the biggest factor in a score. It learns when a worker with uneven income gets paid and warns them early if money may run short before a due date. It then helps them ask for a due date just after payday, tells them which bill to pay first, and keeps a small safety fund to cover any gap. Fewer late payments reported means a stronger record over time, and a monthly check catches mistakes in the credit record.

**Live demo:** https://payrhythm.vercel.app  
Use "Continue with Ravi's demo account" on the login page to explore without signing up.

## Presentation

The project presentation is in [`presentation/PayRhythm_YateePachpande.pptx`](presentation/PayRhythm_YateePachpande.pptx).

## What is in the app

- **Landing page:** the problem, the solution, how it works, key features and an interactive timeline that shows bills moving to just after payday.
- **Try PayRhythm:** the Ravi demo. Switch between *Without PayRhythm*, *Lender approves date change* and *Lender rejects date change* and compare balances and payment status.
- **Sign up, login and onboarding:** validated forms, occupation, income range, language and a consent step with a required checkbox. Permission can be withdrawn any time in Settings.
- **Dashboard:** balance, expected income, upcoming bills, safety fund, payment risk status, sample credit score, income versus expenses, cash flow, payment timeline, predicted income dates and a bill calendar.
- **My Income, My Payments, Payment Planner, Smart Alerts, Safety Fund, Credit Health, Settings.**

## The prediction model

The prototype uses a hybrid idea:

1. **Statistical part (real, runs in the browser):** a bootstrap Monte Carlo simulation. It re-uses the user's own past pay delays, payout amounts and daily spending to build 1,000 possible versions of the coming weeks, then counts how often the balance is too low on a bill's due day. See `src/lib/engine.js`.
2. **AI part (simulated):** reading records and writing alerts and lender letters is done with templates in `src/lib/text.js`. No trained AI model is used.

## Important notes

- All financial data, credit scores and results are **simulated sample data**.
- There is no bank or credit bureau connection, and no real money moves.

## Tech stack

React 18, Vite, Tailwind CSS, Recharts, Lucide React. No backend.

## Run it locally

```bash
npm install
npm run dev
```

Build for production with `npm run build`. The site uses hash routes (for example `#app-dashboard`), so it works on any static host.
