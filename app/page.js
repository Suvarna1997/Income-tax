import Link from "next/link";
import { getAuthUser } from "@/lib/auth";

export default function LandingPage() {
  const user = getAuthUser();
  return (
    <div className="min-h-screen">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold">₹</div>
            <span className="font-semibold text-lg">TaxWise</span>
          </Link>
          <nav className="flex items-center gap-3">
            <Link href="/#features" className="text-sm text-slate-600 hover:text-slate-900">Features</Link>
            <Link href="/#how" className="text-sm text-slate-600 hover:text-slate-900">How it works</Link>
            {user ? (
              <Link href="/dashboard" className="btn btn-primary">Go to dashboard</Link>
            ) : (
              <>
                <Link href="/login" className="btn btn-ghost">Sign in</Link>
                <Link href="/register" className="btn btn-primary">Get started</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <span className="pill bg-brand-50 text-brand-700 mb-4">FY 2024-25 · AY 2025-26</span>
          <h1 className="text-5xl font-bold tracking-tight leading-tight text-slate-900">
            Indian income tax,<br/>decoded in minutes.
          </h1>
          <p className="text-lg text-slate-600 mt-5">
            Upload a salary slip. TaxWise extracts your numbers, compares Old vs New regime, estimates your PF, and suggests where to save more.
          </p>
          <div className="flex gap-3 mt-8">
            <Link href={user ? "/dashboard" : "/register"} className="btn btn-primary px-6 py-3 text-base">
              {user ? "Open dashboard" : "Start free"}
            </Link>
            <Link href="/#how" className="btn btn-secondary px-6 py-3 text-base">See how it works</Link>
          </div>
          <p className="text-xs text-slate-500 mt-4">No credit card. No data leaves your browser without consent.</p>
        </div>

        <div className="card p-8 bg-gradient-to-br from-brand-50 to-white">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Recommended regime</p>
              <p className="text-2xl font-bold text-brand-700">Old regime</p>
            </div>
            <span className="pill bg-green-100 text-green-700">Save ₹17,815</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Stat mini label="Old regime" value="₹41,205" />
            <Stat mini label="New regime" value="₹59,020" />
            <Stat mini label="Gross income" value="₹11,20,000" />
            <Stat mini label="PF balance (est.)" value="₹9,19,055" />
          </div>
        </div>
      </section>

      <section id="features" className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center">Everything you need to file smarter.</h2>
        <div className="grid md:grid-cols-3 gap-6 mt-10">
          <Feature icon="📄" title="Smart slip parsing" body="PDF or pasted text — we pull Basic, HRA, allowances, PF, and more using a robust pattern engine." />
          <Feature icon="⚖️" title="Old vs New regime" body="Side-by-side breakdown with surcharge, cess, and 87A rebate accurately applied." />
          <Feature icon="🏦" title="PF dashboard" body="Estimate your EPF balance, monthly contributions, and interest growth year over year." />
          <Feature icon="💡" title="Smart investment tips" body="See remaining 80C, 80D, 80CCD(1B) headroom and get concrete instrument suggestions." />
          <Feature icon="🔐" title="Private & secure" body="JWT-backed auth. Your salary data stays in your account." />
          <Feature icon="⚡" title="Instant insights" body="Calculations run locally on our server — no third-party tax black-boxes." />
        </div>
      </section>

      <section id="how" className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center">Three steps. Zero tax jargon.</h2>
          <div className="grid md:grid-cols-3 gap-6 mt-10">
            <Step n="1" title="Create an account" body="Sign up in seconds — email and password." />
            <Step n="2" title="Upload your slip" body="Drop a PDF or paste the text. We extract salary components automatically." />
            <Step n="3" title="Get your plan" body="See the best regime, your PF info, and investment moves — all in one dashboard." />
          </div>
          <div className="text-center mt-10">
            <Link href={user ? "/dashboard" : "/register"} className="btn btn-primary px-6 py-3 text-base">
              {user ? "Open dashboard" : "Create free account"}
            </Link>
          </div>
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-6 py-10 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} TaxWise. Demo app. Not professional tax advice.
      </footer>
    </div>
  );
}

function Feature({ icon, title, body }) {
  return (
    <div className="card card-hover">
      <div className="text-3xl">{icon}</div>
      <h3 className="font-semibold mt-3">{title}</h3>
      <p className="text-sm text-slate-600 mt-1">{body}</p>
    </div>
  );
}

function Step({ n, title, body }) {
  return (
    <div className="card text-center">
      <div className="mx-auto w-10 h-10 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold">{n}</div>
      <h3 className="font-semibold mt-3">{title}</h3>
      <p className="text-sm text-slate-600 mt-1">{body}</p>
    </div>
  );
}

function Stat({ label, value, mini }) {
  return (
    <div className={`bg-white rounded-lg border border-slate-200 p-3 ${mini ? "" : "shadow"}`}>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="font-semibold text-slate-900 mt-0.5">{value}</p>
    </div>
  );
}
