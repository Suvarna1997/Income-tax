# TaxWise — Frontend

Next.js 14 app for the IncomeTax / TaxWise project. All business logic and data live in the **`IncomeTax_Backend`** Node.js + MongoDB service in the sibling folder. The Next.js `/api/*` routes are now thin proxies that forward requests to the backend (preserving the auth cookie).

## Run

1. Start the backend first (see `../IncomeTax_Backend/README.md`).
2. Frontend:

```bash
cp .env.local.example .env.local   # set BACKEND_URL + AUTH_SECRET (must match backend)
npm install
npm run dev
```

Open http://localhost:3000.

## Env

| Var                 | Purpose                                                                    |
| ------------------- | -------------------------------------------------------------------------- |
| `BACKEND_URL`       | Where Next.js proxies `/api/*` (default `http://localhost:5000`)           |
| `AUTH_SECRET`       | Must match backend — used by the layout to verify the JWT cookie           |
| `AUTH_COOKIE_NAME`  | Defaults to `taxwise_token`                                                |

## Pages

| Route | Purpose |
|-------|---------|
| `/` | Marketing landing |
| `/register` · `/login` | Auth |
| `/dashboard` | Overview snapshot |
| `/upload` | Salary slip upload + parse |
| `/tax-calculator` | Old vs New regime calculator |
| `/pf` | Provident Fund estimate |
| `/investments` | Deduction-based investment suggestions |
| `/profile` | Account + personal info + logout |

## API (proxied to backend)

`/api/auth/{register,login,logout,me}`, `/api/profile`, `/api/upload`,
`/api/tax/calculate`, `/api/pf/details`, `/api/investments`, `/api/itr/rules`.

## Structure

```
app/
  layout.js, page.js, globals.css
  (auth)/{login,register}/page.js
  (app)/{dashboard,upload,tax-calculator,pf,investments,profile}/page.js
  api/.../route.js          proxies → backend
components/{Sidebar,Topbar}.js
lib/
  auth.js                   JWT cookie verification (shared secret)
  backend.js                proxy helper (cookie + Set-Cookie relay)
middleware.js               route protection
```
