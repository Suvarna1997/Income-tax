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
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => setProfile(d.profile || {}))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton />;

  const result = profile?.last_result;

  if (!result) return <EmptyState />;

  const { summary, tax_old_regime, tax_new_regime, recommendation, pf_details } = result;
  const best = recommendation.best_option;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Dashboard</h1>
          <p className="section-sub">Snapshot of your tax position based on your last calculation.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/upload" className="btn btn-secondary">Upload new slip</Link>
          <Link href="/tax-calculator" className="btn btn-primary">Recalculate</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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

      <section className="grid md:grid-cols-3 gap-4">
        <Link href="/tax-calculator" className="card card-hover">
          <div className="text-2xl">⚖️</div>
          <h3 className="font-semibold mt-2">Tax calculator</h3>
          <p className="text-sm text-slate-600 mt-1">
            Full Old vs New regime breakdown with deductions, surcharge, and cess.
          </p>
          <p className="text-sm text-brand-700 mt-3 font-medium">Open →</p>
        </Link>

        <Link href="/pf" className="card card-hover">
          <div className="text-2xl">🏦</div>
          <h3 className="font-semibold mt-2">Provident Fund</h3>
          <p className="text-sm text-slate-600 mt-1">
            Estimated balance {fmt(pf_details?.balance)}, {pf_details?.years_of_service} years service.
          </p>
          <p className="text-sm text-brand-700 mt-3 font-medium">Open →</p>
        </Link>

        <Link href="/investments" className="card card-hover">
          <div className="text-2xl">💡</div>
          <h3 className="font-semibold mt-2">Investment moves</h3>
          <p className="text-sm text-slate-600 mt-1">
            {result.investment_suggestions?.length || 0} suggestions based on unused deductions.
          </p>
          <p className="text-sm text-brand-700 mt-3 font-medium">Open →</p>
        </Link>
      </section>

      <section className="card">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold">Recommendation</h3>
          <span className="pill bg-brand-50 text-brand-700">{best === "old" ? "Old regime" : "New regime"}</span>
        </div>
        <p className="text-sm text-slate-700">{recommendation.reason}</p>
      </section>
    </div>
  );
}

function Stat({ label, value, highlight, sub }) {
  return (
    <div className={`card ${highlight ? "ring-2 ring-brand-500 bg-brand-50" : ""}`}>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-bold mt-1 text-slate-900">{value}</p>
      {sub ? <p className="text-xs text-slate-500 mt-1">{sub}</p> : null}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="card text-center py-16">
      <div className="text-5xl">📊</div>
      <h2 className="text-xl font-semibold mt-3">No calculation yet</h2>
      <p className="text-slate-600 mt-1 max-w-md mx-auto">
        Upload your salary slip or go to the tax calculator to see your personalized tax insights.
      </p>
      <div className="mt-6 flex gap-3 justify-center">
        <Link href="/upload" className="btn btn-primary">Upload salary slip</Link>
        <Link href="/tax-calculator" className="btn btn-secondary">Enter manually</Link>
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-48 bg-slate-200 rounded animate-pulse" />
      <div className="grid grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-24 bg-slate-200 rounded-xl animate-pulse" />
        ))}
      </div>
    </div>
  );
}
