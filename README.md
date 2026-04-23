# TaxWise — Indian Income Tax Platform

Full-stack Next.js 14 app with auth, multi-page dashboard, salary slip parsing, tax regime comparison, PF estimates, and investment suggestions.

## Features

- 🔐 **Auth** — Email/password register + login, JWT via HTTP-only cookie, bcrypt password hashing, route protection via middleware
- 📄 **Smart slip parsing** — PDF or text, tabular + key:value formats, many aliases (EPF/PF/VPF, HRA/House Rent, Conveyance/LTA, etc.), monthly-to-annual auto-detection
- ⚖️ **Tax calculator** — FY 2024-25 slabs, HRA exemption, 87A rebate, surcharge tiers, 4% cess
- 🏦 **PF module** — Employee/employer contributions, estimated balance with interest compounding
- 💡 **Investment suggestions** — Rule-based tips on remaining 80C / 80D / 80CCD(1B) / 24(b) headroom
- 👤 **User profile** — PAN/phone, saved calculations
- 🎨 **Pro UI** — Sidebar + topbar app shell, landing page, auth pages with split layout

## Stack

- Next.js 14 (App Router) + React 18
- Tailwind CSS
- Node.js API routes
- `pdf-parse` · `bcryptjs` · `jsonwebtoken`
- File-based user store (swap to real DB later)

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Pages

| Route | Purpose |
|-------|---------|
| `/` | Marketing landing |
| `/register` · `/login` | Auth |
| `/dashboard` | Overview snapshot |
| `/upload` | Salary slip upload + parse |
| `/tax-calculator` | Full form + Old vs New regime results |
| `/pf` | Provident Fund dashboard |
| `/investments` | Deduction-based investment suggestions |
| `/profile` | Account + personal info + logout |

## API

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/auth/register` | POST | Create account |
| `/api/auth/login` | POST | Sign in |
| `/api/auth/logout` | POST | Sign out |
| `/api/auth/me` | GET | Current user |
| `/api/profile` | GET/PUT | Personal details + saved data |
| `/api/upload` | POST | Parse salary slip (PDF or JSON text) |
| `/api/tax/calculate` | POST | Full tax breakdown |
| `/api/itr/rules` | GET | Mock ITR rules |
| `/api/pf/details` | GET | Mock PF data |
| `/api/investments` | GET/POST | Suggestions |

## Structure

```
app/
  layout.js                root HTML
  page.js                  landing
  (auth)/
    layout.js              split-screen auth shell
    login/page.js
    register/page.js
  (app)/
    layout.js              sidebar + topbar shell (protected)
    dashboard/page.js
    upload/page.js
    tax-calculator/page.js
    pf/page.js
    investments/page.js
    profile/page.js
  api/
    auth/{register,login,logout,me}/route.js
    profile/route.js
    upload/route.js
    tax/calculate/route.js
    itr/rules/route.js
    pf/details/route.js
    investments/route.js
components/
  Sidebar.js
  Topbar.js
lib/
  auth.js                  JWT + cookies
  userStore.js             file-based user + profile store
  taxEngine.js             slabs, HRA, 87A, surcharge, cess
  salaryParser.js          multi-format extraction
  pfService.js             mock PF calc
  investmentService.js     deduction-headroom suggestions
middleware.js              route protection
```

## Env

Set `AUTH_SECRET` for production:

```
AUTH_SECRET=your-random-long-secret
```

## Notes

- User data stored in `data/users.json` + `data/profiles.json`. For production, swap `lib/userStore.js` to Postgres/Mongo.
- Slip parser handles tabular rows (e.g. `Basic Salary   50,000.00`) and aggregates allowance aliases (Conveyance + Special + LTA).
- Monthly slips auto-annualized ×12 when a "Pay Period" or "Month of" hint is detected.
- Tax engine: FY 2024-25 / AY 2025-26. Update slabs yearly in `lib/taxEngine.js`.
