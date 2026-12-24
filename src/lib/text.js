// Template text standing in for the "AI" part of PayRhythm. A real product would use an AI model.
import { inr } from './format'
import { pctText } from './engine'

export function alertText(kind, lang, v) {
  const en = {
    five: `Your ${inr(v.amount)} ${v.name} is due in ${v.days} days. ${v.gap > 0 ? `You may have a shortfall of ${inr(v.gap)}.` : 'Your forecast shows enough money.'}`,
    one: `Your ${v.name} of ${inr(v.amount)} is due tomorrow. ${v.risk === 'high' ? 'Consider paying this one first.' : 'Keep enough money in your account.'}`,
    short: `PayRhythm expects you may be ${inr(v.gap)} short for your ${v.name}. The chance is ${pctText(v.p)}. Ask the lender for a later date, or use your safety fund.`,
  }
  const hi = {
    five: `आपकी ${inr(v.amount)} की ${v.name} ${v.days} दिन में देय है। ${v.gap > 0 ? `आपके पास ${inr(v.gap)} कम पड़ सकते हैं।` : 'आपके पास पर्याप्त पैसे दिख रहे हैं।'}`,
    one: `आपकी ${inr(v.amount)} की ${v.name} कल देय है। ${v.risk === 'high' ? 'इसे सबसे पहले चुकाने पर विचार करें।' : 'खाते में पर्याप्त पैसे रखें।'}`,
    short: `आपकी ${v.name} के लिए ${inr(v.gap)} कम पड़ सकते हैं। संभावना ${pctText(v.p)} है। कर्ज़दाता से बाद की तारीख़ माँगें या अपना सुरक्षा फंड इस्तेमाल करें।`,
  }
  return (lang === 'hi' ? hi : en)[kind]
}

export function lenderLetter({ name, bill, newDay, newDate, payday }) {
  return `To,
The Branch Manager

Subject: Request to change the due date of my ${bill.name}

Dear Sir or Madam,

I am ${name}. My income arrives weekly, around day ${payday} of each cycle. My ${bill.name} of ${inr(bill.amount)} is due on day ${bill.dueDay}, before my income arrives. I want to pay on time and I have not wanted to miss a payment.

Please move my due date to ${newDate ? newDate : 'day ' + newDay}. This will let me pay on time every month.

Thank you for your help.

Yours sincerely,
${name}`
}

export function disputeLetter({ name }) {
  return `To,
The Grievance Officer
Credit information company

Subject: Request to correct a mistake in my credit record

Dear Sir or Madam,

I am ${name}. My credit record shows my bike loan (account ending 4821) as paid 31 days late for March. My bank statement shows that I paid on 11 March, one day before the due date of 12 March. I attach the page of my bank statement that shows this payment.

Please correct this entry and tell me when it is done.

Yours sincerely,
${name}`
}
