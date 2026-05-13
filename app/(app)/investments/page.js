"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

function fmt(n) {
  if (n == null) return "—";
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

const RISK_COLORS = {
  Low: "bg-green-100 text-green-700",
  "Medium": "bg-yellow-100 text-yellow-700",
  "Medium-High": "bg-orange-100 text-orange-700",
  High: "bg-red-100 text-red-700",
  "N/A": "bg-slate-100 text-slate-600",
};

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
          <h1 className="section-title">Tax-saving investment suggestions</h1>
          <p className="section-sub">Based on your unused deduction limits this financial year.</p>
        </div>
        <Link href="/tax-calculator" className="btn btn-secondary">Update deductions</Link>
      </div>

      <div className="card bg-amber-50 border-amber-200">
        <p className="text-sm text-amber-900">
          <strong>Old regime only:</strong> These deductions (80C, 80D, NPS) apply only under the old tax regime. If the new regime saves you more money overall, these investments still make sense for long-term wealth — just not for tax saving.
        </p>
      </div>

      <div className="space-y-4">
        {suggestions.map((s) => (
          <div key={s.section} className="card">
            <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
              <h3 className="font-semibold text-lg">Section {s.section}</h3>
              {s.remaining_limit > 0 ? (
                <span className="pill bg-brand-50 text-brand-700 font-semibold">{fmt(s.remaining_limit)} remaining</span>
              ) : (
                <span className="pill bg-slate-100 text-slate-600">Limit maxed</span>
              )}
            </div>
            <p className="text-sm text-slate-600 mb-4">{s.note}</p>

            {s.options?.length > 0 && (
              <div className="space-y-3">
                {s.options.map((o) => (
                  <div key={o.name} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-900">{o.name}</p>
                        {o.description && (
                          <p className="text-xs text-slate-500 mt-1 leading-relaxed">{o.description}</p>
                        )}
                      </div>
                      <span className="text-sm font-semibold text-brand-700 flex-shrink-0">{o.returns}</span>
                    </div>
                    <div className="mt-2 flex gap-2 flex-wrap">
                      <span className={`pill ${RISK_COLORS[o.risk] || "bg-slate-100 text-slate-600"}`}>
                        Risk: {o.risk}
                      </span>
                      <span className="pill bg-slate-100 text-slate-600">Lock-in: {o.lock_in}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="card bg-blue-50 border-blue-200 text-sm text-blue-900 space-y-1">
        <p><strong>Disclaimer:</strong> These are general suggestions based on common tax-saving instruments. Returns shown are approximate historical figures, not guarantees.</p>
        <p>Consult a SEBI-registered financial advisor for personalised investment advice.</p>
      </div>
    </div>
  );
}
