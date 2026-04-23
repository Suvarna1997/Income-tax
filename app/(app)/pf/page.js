"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

function fmt(n) {
  if (n == null) return "—";
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

export default function PFPage() {
  const [pf, setPf] = useState(null);
  const [basic, setBasic] = useState(0);
  const [years, setYears] = useState(3);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const p = await fetch("/api/profile").then((r) => r.json());
      const prof = p.profile || {};
      const b = prof.last_result?.summary ? (prof.tax_input?.basic || prof.salary?.basic || 0) : prof.salary?.basic || 0;
      const y = prof.tax_input?.years_of_service || 3;
      setBasic(b);
      setYears(y);
      const q = new URLSearchParams({ basic: String(b), years: String(y) });
      const r = await fetch(`/api/pf/details?${q.toString()}`).then((x) => x.json());
      setPf(r);
      setLoading(false);
    }
    load();
  }, []);

  async function recalc() {
    const q = new URLSearchParams({ basic: String(basic), years: String(years) });
    const r = await fetch(`/api/pf/details?${q.toString()}`).then((x) => x.json());
    setPf(r);
  }

  if (loading) return <div className="text-slate-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Provident Fund</h1>
          <p className="section-sub">Estimated EPF balance and contributions based on your salary.</p>
        </div>
        <Link href="/tax-calculator" className="btn btn-secondary">Update salary details</Link>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Stat label="Estimated balance" value={fmt(pf?.balance)} highlight />
        <Stat label="Annual employee contribution" value={fmt(pf?.employee_contribution)} />
        <Stat label="Annual employer contribution" value={fmt(pf?.employer_contribution)} />
        <Stat label="Interest rate" value={pf ? (pf.interest_rate * 100).toFixed(2) + "%" : "—"} />
      </section>

      <section className="card">
        <h3 className="font-semibold mb-4">Recalculate</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="label">Annual basic salary (₹)</label>
            <input className="input" type="number" value={basic} onChange={(e) => setBasic(parseFloat(e.target.value) || 0)} />
          </div>
          <div>
            <label className="label">Years of service</label>
            <input className="input" type="number" value={years} onChange={(e) => setYears(parseInt(e.target.value || "0", 10))} />
          </div>
          <div className="flex items-end">
            <button className="btn btn-primary w-full" onClick={recalc}>Recalculate</button>
          </div>
        </div>
      </section>

      <section className="card">
        <h3 className="font-semibold mb-4">Account details</h3>
        <dl className="grid md:grid-cols-2 gap-4 text-sm">
          <Row label="UAN" value={pf?.uan} />
          <Row label="Employer" value={pf?.employer_name} />
          <Row label="Monthly employee contribution" value={fmt(pf?.monthly_employee_contribution)} />
          <Row label="Monthly employer contribution" value={fmt(pf?.monthly_employer_contribution)} />
          <Row label="Years of service" value={pf?.years_of_service} />
          <Row label="Last updated" value={pf?.last_updated} />
        </dl>
        <p className="text-xs text-slate-500 mt-4">
          Mock data. Real EPFO integration would replace this with your UAN-linked PF passbook.
        </p>
      </section>
    </div>
  );
}

function Stat({ label, value, highlight }) {
  return (
    <div className={`card ${highlight ? "ring-2 ring-brand-500 bg-brand-50" : ""}`}>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between border-b border-slate-100 pb-2">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-slate-800">{value ?? "—"}</span>
    </div>
  );
}
