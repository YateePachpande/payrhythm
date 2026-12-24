# PayRhythm

**PayRhythm helps your bills match the days you get paid.**

An interactive fintech web app prototype for gig workers, delivery partners, freelancers and other people with irregular income. Bills such as loan EMIs and card payments fall on fixed dates, but income does not. PayRhythm forecasts when money may run short, warns early, helps plan which bill to pay first, builds a small safety fund and watches the credit record for mistakes.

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
- PayRhythm cannot change or guarantee a credit score. A lender decides on any change to a due date.
- Accounts and data are stored only in the visitor's browser (local storage). Passwords are never sent anywhere. Do not use a real password.

## Tech stack

React 18, Vite, Tailwind CSS, Recharts, Lucide React. No backend.

## Run it locally

```bash
npm install
npm run dev
```

Build for production with `npm run build`. The site uses hash routes (for example `#app-dashboard`), so it works on any static host.
