"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

function fmt(n) {
  if (n == null) return "—";
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

export default function InvestmentsPage() {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const p = await fetch("/api/profile").then((r) => r.json());
      const prof = p.profile || {};
      const body = {
        pf: prof.tax_input?.pf || prof.salary?.pf || 0,
        deductions: prof.tax_input?.deductions || {},
      };
      const r = await fetch("/api/investments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      }).then((x) => x.json());
      setSuggestions(r.suggestions || []);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <div className="text-slate-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Investment suggestions</h1>
          <p className="section-sub">Based on how much of each deduction you’ve used so far.</p>
        </div>
        <Link href="/tax-calculator" className="btn btn-secondary">Update deductions</Link>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {suggestions.map((s) => (
          <div key={s.section} className="card">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-lg">Section {s.section}</h3>
              {s.remaining_limit ? (
                <span className="pill bg-brand-50 text-brand-700">{fmt(s.remaining_limit)} left</span>
              ) : (
                <span className="pill bg-slate-100 text-slate-600">Maxed</span>
              )}
            </div>
            <p className="text-sm text-slate-600">{s.note}</p>

            {s.options?.length ? (
              <div className="mt-4 space-y-2">
                {s.options.map((o) => (
                  <div key={o.name} className="rounded-lg border border-slate-200 p-3">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-slate-900">{o.name}</p>
                      <span className="text-xs text-slate-500">{o.returns}</span>
                    </div>
                    <div className="mt-1 flex gap-2">
                      <span className="pill bg-slate-100 text-slate-600">Risk: {o.risk}</span>
                      <span className="pill bg-slate-100 text-slate-600">Lock-in: {o.lock_in}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <div className="card bg-amber-50 border-amber-200">
        <p className="text-sm text-amber-900">
          <strong>Heads up:</strong> New regime does not allow 80C / 80D / 80CCD(1B) deductions. These suggestions primarily benefit old regime filers.
        </p>
      </div>
    </div>
  );
}
