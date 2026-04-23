"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

function fmt(n) {
  if (n == null) return "—";
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

const EMPTY = {
  basic: "",
  hra: "",
  allowances: "",
  bonuses: "",
  pf: "",
  professional_tax: "",
  rent_paid: "",
  metro: false,
  years_of_service: 3,
  deductions: { sec_80c: "", sec_80d: "", sec_80ccd_1b: "", sec_24b_home_loan: "" },
};

export default function TaxCalculatorPage() {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => {
        const p = d.profile || {};
        setForm((f) => ({
          ...f,
          ...(p.salary || {}),
          ...(p.tax_input || {}),
          deductions: { ...f.deductions, ...((p.tax_input && p.tax_input.deductions) || {}) },
        }));
        if (p.last_result) setResult(p.last_result);
      })
      .finally(() => setLoadingProfile(false));
  }, []);

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }
  function setDed(k, v) {
    setForm((f) => ({ ...f, deductions: { ...f.deductions, [k]: v } }));
  }
  const num = (v) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : 0;
  };

  async function calculate(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = {
        basic: num(form.basic),
        hra: num(form.hra),
        allowances: num(form.allowances),
        bonuses: num(form.bonuses),
        pf: num(form.pf),
        professional_tax: num(form.professional_tax),
        rent_paid: num(form.rent_paid),
        metro: !!form.metro,
        years_of_service: num(form.years_of_service) || 3,
        deductions: {
          sec_80c: num(form.deductions.sec_80c),
          sec_80d: num(form.deductions.sec_80d),
          sec_80ccd_1b: num(form.deductions.sec_80ccd_1b),
          sec_24b_home_loan: num(form.deductions.sec_24b_home_loan),
        },
      };
      const res = await fetch("/api/tax/calculate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Calculation failed");
      setResult(data);
      await fetch("/api/profile", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tax_input: payload, last_result: data }),
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  if (loadingProfile) return <div className="text-slate-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">Tax calculator</h1>
        <p className="section-sub">Enter annual figures. We’ll compute both regimes with deductions, surcharge and cess.</p>
      </div>

      <form onSubmit={calculate} className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section className="card">
            <h2 className="font-semibold">Salary components (annual ₹)</h2>
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <NumField label="Basic salary" value={form.basic} onChange={(v) => set("basic", v)} required />
              <NumField label="HRA" value={form.hra} onChange={(v) => set("hra", v)} />
              <NumField label="Special / other allowances" value={form.allowances} onChange={(v) => set("allowances", v)} />
              <NumField label="Bonus / variable pay" value={form.bonuses} onChange={(v) => set("bonuses", v)} />
              <NumField label="PF (annual)" value={form.pf} onChange={(v) => set("pf", v)} />
              <NumField label="Professional tax" value={form.professional_tax} onChange={(v) => set("professional_tax", v)} />
            </div>
          </section>

          <section className="card">
            <h2 className="font-semibold">HRA exemption inputs</h2>
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <NumField label="Rent paid (annual)" value={form.rent_paid} onChange={(v) => set("rent_paid", v)} />
              <label className="flex items-center gap-2 mt-7">
                <input
                  type="checkbox"
                  checked={form.metro}
                  onChange={(e) => set("metro", e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-sm text-slate-700">I live in a metro city</span>
              </label>
            </div>
          </section>

          <section className="card">
            <h2 className="font-semibold">Deductions (old regime only)</h2>
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <NumField label="80C (limit ₹1,50,000)" value={form.deductions.sec_80c} onChange={(v) => setDed("sec_80c", v)} />
              <NumField label="80D (limit ₹25,000)" value={form.deductions.sec_80d} onChange={(v) => setDed("sec_80d", v)} />
              <NumField label="80CCD(1B) NPS (limit ₹50,000)" value={form.deductions.sec_80ccd_1b} onChange={(v) => setDed("sec_80ccd_1b", v)} />
              <NumField label="24(b) home loan (limit ₹2,00,000)" value={form.deductions.sec_24b_home_loan} onChange={(v) => setDed("sec_24b_home_loan", v)} />
            </div>
          </section>

          {error ? <p className="text-sm text-red-600">{error}</p> : null}

          <div className="flex gap-3">
            <button className="btn btn-primary px-6" disabled={loading}>
              {loading ? "Calculating..." : "Calculate"}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setForm(EMPTY)}>
              Clear
            </button>
          </div>
        </div>

        <aside className="lg:col-span-1">
          <div className="sticky top-24 space-y-4">
            {result ? (
              <>
                <ResultCard title="Recommendation" highlight>
                  <p className="text-xs uppercase tracking-wide text-brand-700">Best option</p>
                  <p className="text-2xl font-bold">
                    {result.recommendation.best_option === "old" ? "Old regime" : "New regime"}
                  </p>
                  <p className="text-sm text-slate-600 mt-1">Save {fmt(result.recommendation.savings)}</p>
                </ResultCard>

                <RegimeCard title="Old regime" data={result.tax_old_regime} best={result.recommendation.best_option === "old"} />
                <RegimeCard title="New regime" data={result.tax_new_regime} best={result.recommendation.best_option === "new"} />

                <button type="button" className="btn btn-secondary w-full" onClick={() => router.push("/dashboard")}>
                  View full dashboard →
                </button>
              </>
            ) : (
              <div className="card text-center py-10">
                <p className="text-sm text-slate-500">Fill in the form and hit Calculate to see your regime comparison here.</p>
              </div>
            )}
          </div>
        </aside>
      </form>
    </div>
  );
}

function NumField({ label, value, onChange, required }) {
  return (
    <div>
      <label className="label">
        {label}
        {required ? <span className="text-red-500 ml-1">*</span> : null}
      </label>
      <input
        className="input"
        type="number"
        min="0"
        step="1"
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function ResultCard({ children, title, highlight }) {
  return (
    <div className={`card ${highlight ? "bg-gradient-to-br from-brand-50 to-white ring-1 ring-brand-200" : ""}`}>
      <h3 className="font-semibold text-slate-800">{title}</h3>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function RegimeCard({ title, data, best }) {
  return (
    <div className={`card ${best ? "ring-2 ring-brand-500" : ""}`}>
      <div className="flex items-center justify-between">
        <h4 className="font-semibold">{title}</h4>
        {best ? <span className="pill bg-brand-600 text-white">Best</span> : null}
      </div>
      <p className="text-2xl font-bold mt-1">{fmt(data.total_tax)}</p>
      <div className="text-sm mt-3 space-y-1">
        <Row label="Taxable income" value={fmt(data.taxable_income)} />
        <Row label="Base tax" value={fmt(data.base_tax)} />
        <Row label="Surcharge" value={fmt(data.surcharge)} />
        <Row label="Cess (4%)" value={fmt(data.cess)} />
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-600">{label}</span>
      <span className="font-medium text-slate-800">{value}</span>
    </div>
  );
}
