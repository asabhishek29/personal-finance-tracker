<div align="center">

# The ₹ Ledger

### Money, mastered.

**A personal finance tracker for India — printed like a newspaper, not another grey dashboard.**

### 🔴 Live: [personal-finance-tracker-abhishek-ce51.vercel.app](https://personal-finance-tracker-abhishek-ce51.vercel.app/welcome)

Installable on Android & iPhone (PWA) — open the link, tap Install / Add to Home Screen.

Income, expenses, budgets and savings goals in rupees, set in ink on ivory paper,
ruled in vermilion red, and read every morning like the front page of your own economy.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ecf8e?style=flat-square&logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-Deploy-black?style=flat-square&logo=vercel)

</div>

---

> *Finance apps look like spreadsheets wearing makeup. We printed a newspaper instead.*

## Inside this edition

| Column | What it does |
| --- | --- |
| 📰 **Editor's Notes** | Your month read like an analyst: biggest leak, largest expense, daily average, projected month-end spend, savings verdict |
| 🟥 **Safe to Spend Today** | One number every morning — balance spread over the days left. Stay under it, end the month green |
| ❤️ **Money Health Score** | Savings rate, budgets, goals and no-spend days distilled into a mark out of 100 |
| 🔥 **Spending Heatmap** | Every day a square; darker red, heavier spending |
| 📈 **Cash-flow & Yearly Charts** | Daily income vs expenses, category donut, 12-month view (Recharts) |
| 🔁 **Recurring Detector** | Same charge, same amount, more than once — subscriptions can't hide |
| ⚖️ **Month vs Last Month** | Income, expenses and balance with honest ▲▼ deltas |
| 🎯 **Budgets** | Per-category monthly limits with 80% / 100% warnings |
| 🐷 **Savings Goals** | Animated progress rings, add money in one tap |
| 🏆 **Honours Board** | Streaks and achievement badges that light up as you earn them |
| ⌘K **Command Palette** | Keyboard-first navigation, plus **N** to add a transaction anywhere |
| ⬇️ **Export & Print** | CSV download and a clean printable monthly statement |

Plus: email auth with name signup, starter categories auto-seeded (Salary, Food Delivery,
Transport, Subscriptions…), UPI/Cash/Card/Bank payment methods, search + filters,
category deep-dive, and a cinematic `/welcome` landing page.

## Design language

**Private-bank editorial.** Ivory paper `#f4f1ea`, ink `#111111`, one vermilion accent
`#e63b2e`. Serif headlines, uppercase kickers, sharp corners, hard offset shadows.
No gradients-for-the-sake-of-it, no glassmorphism, no generic SaaS grey.

## Tech stack

- **Next.js 16** (App Router) + **TypeScript**
- **Tailwind CSS 4** for the editorial design system
- **Supabase** — Postgres database, email auth, Row Level Security (every user sees only their own rows)
- **Recharts** for charts, **Framer Motion** for animation, **Lucide** for icons
- **Vercel** for deployment

## Getting started

```bash
git clone https://github.com/asabhishek29/personal-finance-tracker.git
cd personal-finance-tracker
npm install
```

Create `.env.local` with your Supabase project values:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-publishable-key
```

> Never commit `.env.local`, and never use the `service_role` secret key in the browser.

Create the `categories`, `transactions`, `budgets` and `goals` tables in Supabase
(each with Row Level Security and own-row policies), then:

```bash
npm run dev
```

Open [http://localhost:3000/welcome](http://localhost:3000/welcome) for the front page,
or [http://localhost:3000](http://localhost:3000) for the dashboard.

## Roadmap

- [ ] Recurring bills & reminders
- [ ] Split expenses with friends
- [ ] Bank / UPI statement import (after a security review)
- [ ] Companion project: [AI Travel Planner](https://github.com/asabhishek29/ai-travel-planner)

## Credits

Built by **[Abhishek Sinha](https://github.com/asabhishek29)** (BCA '27),
with **[Adrika Nandy](https://github.com/adrikanandy20)** as collaborator,
building the AI Travel Planner in parallel from the same plan.

<div align="center">

*The ₹ Ledger · Est. 2026 · Printed in India*

</div>
