"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

function fmt(n) {
  if (n == null) return "—";
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

export default function DashboardPage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/profile", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setProfile(d.profile || {}))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton />;

  const result = profile?.last_result;

  if (!result) return <EmptyState />;

  const { summary, tax_old_regime, tax_new_regime, recommendation, pf_details, fy, ay, savings_tips = [] } = result;
  const best = recommendation.best_option;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Dashboard</h1>
          <p className="section-sub">
            Tax snapshot for FY {fy || "2025-26"} · AY {ay || "2026-27"}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/upload" className="btn btn-secondary">Upload new slip</Link>
          <Link href="/tax-calculator" className="btn btn-primary">Recalculate</Link>
        </div>
      </div>

      {/* Key stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Gross income" value={fmt(summary.gross_income)} />
        <Stat label="Old regime tax" value={fmt(tax_old_regime.total_tax)} />
        <Stat label="New regime tax" value={fmt(tax_new_regime.total_tax)} />
        <Stat
          label="You save"
          value={fmt(recommendation.savings)}
          highlight
          sub={`under ${best === "old" ? "Old" : "New"} regime`}
        />
      </div>

      {/* Recommendation */}
      <section className="card">
        <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
          <h3 className="font-semibold">Recommendation</h3>
          <span className="pill bg-brand-50 text-brand-700 font-semibold">
            {best === "old" ? "Old regime" : "New regime"}
          </span>
        </div>
        <p className="text-sm text-slate-700">{recommendation.reason}</p>
        <Link href="/tax-calculator" className="mt-3 inline-block text-sm text-brand-600 hover:text-brand-700 font-medium">
          Adjust inputs to recalculate →
        </Link>
      </section>

      {savings_tips.length > 0 && (
        <section>
          <div className="mb-3">
            <h3 className="font-semibold text-slate-900">Tax-saving tips</h3>
            <p className="text-sm text-slate-500">Personalised ideas based on the recommended regime.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {savings_tips.map((tip) => (
              <TipCard key={tip.title} tip={tip} />
            ))}
          </div>
        </section>
      )}

      {/* Quick links */}
      <section className="grid md:grid-cols-4 gap-4">
        <Link href="/tax-calculator" className="card card-hover">
          <div className="text-2xl">⚖️</div>
          <h3 className="font-semibold mt-2">Tax calculator</h3>
          <p className="text-sm text-slate-600 mt-1">
            Old vs New regime with deductions, surcharge, cess.
          </p>
          <p className="text-sm text-brand-700 mt-3 font-medium">Open →</p>
        </Link>

        <Link href="/pf" className="card card-hover">
          <div className="text-2xl">🏦</div>
          <h3 className="font-semibold mt-2">Provident Fund</h3>
          <p className="text-sm text-slate-600 mt-1">
            Balance {fmt(pf_details?.balance)}, {pf_details?.years_of_service} yr service.
          </p>
          <p className="text-sm text-brand-700 mt-3 font-medium">Open →</p>
        </Link>

        <Link href="/investments" className="card card-hover">
          <div className="text-2xl">💡</div>
          <h3 className="font-semibold mt-2">Investment moves</h3>
          <p className="text-sm text-slate-600 mt-1">
            {result.investment_suggestions?.length || 0} tax-saving suggestions.
          </p>
          <p className="text-sm text-brand-700 mt-3 font-medium">Open →</p>
        </Link>

        <Link href="/learn" className="card card-hover">
          <div className="text-2xl">📖</div>
          <h3 className="font-semibold mt-2">Tax guide</h3>
          <p className="text-sm text-slate-600 mt-1">
            New to taxes? Plain-language guide, glossary, and checklist.
          </p>
          <p className="text-sm text-brand-700 mt-3 font-medium">Open →</p>
        </Link>
      </section>

      {/* Filing deadline banner */}
      <section className="card bg-amber-50 border-amber-200">
        <div className="flex items-start gap-3">
          <span className="text-2xl flex-shrink-0">🗓️</span>
          <div>
            <p className="font-semibold text-amber-900">Filing deadline: July 31, 2026</p>
            <p className="text-sm text-amber-800 mt-1">
              ITR for FY 2025-26 must be filed by July 31, 2026 to avoid late fees. Form 16 from your employer is available after June 15, 2026.
            </p>
            <Link href="/learn#checklist" className="mt-2 inline-block text-sm text-amber-900 font-medium hover:underline">
              View filing checklist →
            </Link>
          </div>
        </div>
      </section>

      {/* Regime breakdown */}
      <section className="grid md:grid-cols-2 gap-4">
        <RegimeDetail title="Old regime" data={tax_old_regime} best={best === "old"} />
        <RegimeDetail title="New regime" data={tax_new_regime} best={best === "new"} />
      </section>
    </div>
  );
}

function RegimeDetail({ title, data, best }) {
  return (
    <div className={`card ${best ? "ring-2 ring-brand-500" : ""}`}>
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold">{title}</h4>
        {best && <span className="pill bg-brand-600 text-white">Best for you</span>}
      </div>
      <p className="text-2xl font-bold text-slate-900">{fmt(data.total_tax)}</p>
      <div className="mt-3 space-y-1.5 text-sm">
        <Row label="Taxable income" value={fmt(data.taxable_income)} />
        <Row label="Base tax" value={fmt(data.base_tax)} />
        {data.surcharge > 0 && <Row label="Surcharge" value={fmt(data.surcharge)} />}
        <Row label="Cess (4%)" value={fmt(data.cess)} />
        <div className="border-t border-slate-100 pt-1.5">
          <Row label="Total tax payable" value={fmt(data.total_tax)} bold />
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, highlight, sub }) {
  return (
    <div className={`card ${highlight ? "ring-2 ring-brand-500 bg-brand-50" : ""}`}>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-bold mt-1 text-slate-900">{value}</p>
      {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
  );
}

function TipCard({ tip }) {
  const colors = {
    green: "border-green-200 bg-green-50 text-green-800",
    blue: "border-blue-200 bg-blue-50 text-blue-800",
    purple: "border-purple-200 bg-purple-50 text-purple-800",
    amber: "border-amber-200 bg-amber-50 text-amber-800",
    slate: "border-slate-200 bg-slate-50 text-slate-700",
  };
  return (
    <div className={`rounded-lg border p-4 ${colors[tip.color] || colors.slate}`}>
      <p className="font-semibold">{tip.title}</p>
      <p className="text-sm mt-1 opacity-90">{tip.detail}</p>
    </div>
  );
}

function Row({ label, value, bold }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-600">{label}</span>
      <span className={`${bold ? "font-bold text-slate-900" : "font-medium text-slate-800"}`}>{value}</span>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">Dashboard</h1>
        <p className="section-sub">FY 2025-26 · AY 2026-27</p>
      </div>

      <div className="card text-center py-12">
        <div className="text-5xl">📊</div>
        <h2 className="text-xl font-semibold mt-3">No calculation yet</h2>
        <p className="text-slate-600 mt-1 max-w-md mx-auto">
          Upload your salary slip or enter details manually to see your personalised tax comparison.
        </p>
        <div className="mt-6 flex gap-3 justify-center">
          <Link href="/upload" className="btn btn-primary">Upload salary slip</Link>
          <Link href="/tax-calculator" className="btn btn-secondary">Enter manually</Link>
        </div>
      </div>

      <div className="card bg-brand-50 border-brand-200">
        <div className="flex items-start gap-3">
          <span className="text-2xl flex-shrink-0">📖</span>
          <div>
            <p className="font-semibold text-brand-900">First time filing taxes?</p>
            <p className="text-sm text-brand-800 mt-1">
              Our beginner's guide explains income tax, old vs new regime, Form 16, deductions, and what documents you need — in plain language.
            </p>
            <Link href="/learn" className="mt-2 inline-block btn btn-primary text-xs">
              Read the guide →
            </Link>
          </div>
        </div>
      </div>

      <section className="card bg-amber-50 border-amber-200">
        <div className="flex items-start gap-3">
          <span className="text-2xl flex-shrink-0">🗓️</span>
          <div>
            <p className="font-semibold text-amber-900">Filing deadline: July 31, 2026</p>
            <p className="text-sm text-amber-800 mt-1">
              ITR for FY 2025-26 must be filed by July 31, 2026. Your employer will provide Form 16 after June 15.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-48 bg-slate-200 rounded animate-pulse" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-24 bg-slate-200 rounded-xl animate-pulse" />
        ))}
      </div>
    </div>
  );
}
