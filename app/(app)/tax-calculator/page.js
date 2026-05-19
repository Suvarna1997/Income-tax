"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function fmt(n) {
  if (n == null) return "—";
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

const SALARY_KEYS = ["basic", "hra", "allowances", "bonuses", "pf", "professional_tax"];

const EMPTY = {
  fy: "2025-26",
  basic: "",
  hra: "",
  allowances: "",
  bonuses: "",
  other_income: "",
  pf: "",
  professional_tax: "",
  rent_paid: "",
  metro: false,
  is_senior_citizen: false,
  parents_senior_citizen: false,
  years_of_service: 3,
  deductions: {
    sec_80c: "",
    sec_80d_self: "",
    sec_80d_parents: "",
    sec_80ccd_1b: "",
    sec_24b_home_loan: "",
    sec_80e: "",
    sec_80g: "",
    sec_80tta: "",
    sec_80eea: "",
  },
};

const TIPS = {
  basic: "Fixed portion of your salary. Usually 40-50% of CTC. Forms the base for PF and HRA calculations.",
  hra: "House Rent Allowance — paid by employer if you live in rented accommodation. Not taxable if you actually pay rent.",
  allowances: "All other allowances: special allowance, conveyance, medical, LTA, DA etc. Enter combined annual total.",
  bonuses: "Performance bonus, joining bonus, or any variable pay received this financial year.",
  other_income: "Freelance income, rental income, interest on FDs, or any other income outside salary.",
  pf: "Your (employee) PF contribution per year. Counts toward Section 80C limit of ₹1.5L.",
  professional_tax: "State-level tax deducted from salary. Max ₹2,500/year. Not available in all states.",
  rent_paid: "Total rent you actually paid this year. Required to calculate your HRA exemption.",
  metro: "Mumbai, Delhi, Kolkata, Chennai are classified as metro cities. Metro residents get 50% (vs 40%) of basic as HRA cap.",
  sec_80c: "ELSS, PPF, LIC premium, 5-yr FD, NSC, home loan principal, tuition fees — combined limit ₹1,50,000/year. Your PF contribution is already included.",
  sec_80d_self: "Health insurance premium for yourself, spouse, and children. Limit: ₹25,000 (₹50,000 if you are a senior citizen).",
  sec_80d_parents: "Health insurance premium for your parents. Limit: ₹25,000 (₹50,000 if parents are senior citizens).",
  sec_80ccd_1b: "Additional NPS (National Pension System) contribution. EXTRA deduction of ₹50,000 over and above the ₹1.5L 80C limit.",
  sec_24b_home_loan: "Interest paid on home loan for self-occupied property. Max ₹2,00,000/year. Only in old regime.",
  sec_80e: "Interest paid on education loan (for higher studies). No upper limit. Only in old regime.",
  sec_80g: "Donations to eligible charitable organisations. Enter the eligible deductible amount (50% or 100% of donation).",
  sec_80tta: "Interest earned in savings bank account. Max ₹10,000/year (₹50,000 for senior citizens — claimed as 80TTB).",
  sec_80eea: "Additional interest on home loan for affordable housing (stamp duty value ≤ ₹45L). Max ₹1,50,000. Cannot combine with 24(b).",
};

// Tooltip with smart direction: flips left/right based on prop
function Tooltip({ text, dir = "left" }) {
  const [show, setShow] = useState(false);
  const pos = dir === "right" ? "right-0" : "left-0";
  return (
    <span className="relative inline-flex ml-1 align-middle">
      <button
        type="button"
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        onFocus={() => setShow(true)}
        onBlur={() => setShow(false)}
        className="w-4 h-4 rounded-full bg-slate-200 text-slate-500 text-[10px] font-bold flex items-center justify-center hover:bg-brand-100 hover:text-brand-700 transition flex-shrink-0"
        aria-label="More info"
      >
        ?
      </button>
      {show && (
        <span className={`absolute z-50 bottom-6 ${pos} w-64 bg-slate-900 text-white text-xs rounded-lg p-3 shadow-xl leading-relaxed pointer-events-none`}>
          {text}
        </span>
      )}
    </span>
  );
}

function NumField({ label, value, onChange, required, tip, tipDir, autoFilled }) {
  return (
    <div>
      <label className="label flex items-center gap-1">
        <span>{label}</span>
        {required && <span className="text-red-500">*</span>}
        {tip && <Tooltip text={tip} dir={tipDir} />}
        {autoFilled && value !== "" && (
          <span className="ml-auto text-[10px] text-brand-600 font-medium bg-brand-50 px-1.5 py-0.5 rounded">auto</span>
        )}
      </label>
      <input
        className={`input transition ${autoFilled && value !== "" ? "border-brand-300 bg-brand-50/30" : ""}`}
        type="number"
        min="0"
        step="1"
        required={required}
        value={value}
        placeholder="0"
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function SectionHeader({ title, subtitle }) {
  return (
    <div className="mb-4">
      <h2 className="font-semibold text-slate-900">{title}</h2>
      {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
    </div>
  );
}

export default function TaxCalculatorPage() {
  return (
    <Suspense>
      <TaxCalculatorInner />
    </Suspense>
  );
}

function TaxCalculatorInner() {
  const router = useRouter();

  const [form, setForm] = useState(EMPTY);
  const [autoFilledKeys, setAutoFilledKeys] = useState(new Set());
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [error, setError] = useState("");
  const [showAllDeductions, setShowAllDeductions] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => {
        const p = d.profile || {};
        const sal = p.salary || {};

          // Pre-fill only salary fields extracted from the slip
          const salaryOverrides = Object.fromEntries(
            SALARY_KEYS.filter((k) => sal[k] != null && sal[k] > 0).map((k) => [k, sal[k]])
          );
          setAutoFilledKeys(new Set(Object.keys(salaryOverrides)));
          setForm({ ...EMPTY, ...salaryOverrides });
        
        // Direct visit: form stays EMPTY — user enters manually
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
        fy: form.fy,
        basic: num(form.basic),
        hra: num(form.hra),
        allowances: num(form.allowances),
        bonuses: num(form.bonuses),
        other_income: num(form.other_income),
        pf: num(form.pf),
        professional_tax: num(form.professional_tax),
        rent_paid: num(form.rent_paid),
        metro: !!form.metro,
        is_senior_citizen: !!form.is_senior_citizen,
        parents_senior_citizen: !!form.parents_senior_citizen,
        years_of_service: num(form.years_of_service) || 3,
        deductions: {
          sec_80c: num(form.deductions.sec_80c),
          sec_80d_self: num(form.deductions.sec_80d_self),
          sec_80d_parents: num(form.deductions.sec_80d_parents),
          sec_80ccd_1b: num(form.deductions.sec_80ccd_1b),
          sec_24b_home_loan: num(form.deductions.sec_24b_home_loan),
          sec_80e: num(form.deductions.sec_80e),
          sec_80g: num(form.deductions.sec_80g),
          sec_80tta: num(form.deductions.sec_80tta),
          sec_80eea: num(form.deductions.sec_80eea),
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
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      // Profile auto-saved by backend tax route; no extra PUT needed here
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  if (loadingProfile) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-56 bg-slate-200 rounded animate-pulse" />
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="card"><div className="h-32 bg-slate-100 rounded-lg animate-pulse" /></div>
            <div className="card"><div className="h-52 bg-slate-100 rounded-lg animate-pulse" /></div>
            <div className="card"><div className="h-40 bg-slate-100 rounded-lg animate-pulse" /></div>
          </div>
          <div className="card h-64 bg-slate-100 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Tax calculator</h1>
          <p className="section-sub">Compare Old vs New tax regime — enter annual figures.</p>
        </div>
        <Link href="/learn" className="btn btn-secondary text-xs">
          New to taxes? Start here →
        </Link>
      </div>

      {autoFilledKeys.size > 0 && (
        <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
          <span className="text-green-600 text-lg">✓</span>
          <div>
            <p className="text-sm font-medium text-green-900">Salary slip values loaded</p>
            <p className="text-xs text-green-700 mt-0.5">
              {autoFilledKeys.size} field{autoFilledKeys.size > 1 ? "s" : ""} auto-filled. Fields marked <span className="font-semibold">auto</span> came from your slip. Verify and hit Calculate.
            </p>
          </div>
        </div>
      )}

      {saved && (
        <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
          ✓ Calculation saved to your profile.
        </div>
      )}

      <form onSubmit={calculate} className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">

          {/* FY Selector */}
          <section className="card">
            <SectionHeader title="Financial Year" subtitle="Which year are you filing for?" />
            <div className="flex gap-3">
              {["2024-25", "2025-26"].map((fy) => (
                <button
                  key={fy}
                  type="button"
                  onClick={() => set("fy", fy)}
                  className={`flex-1 py-3 rounded-xl border-2 text-sm font-semibold transition ${
                    form.fy === fy
                      ? "border-brand-500 bg-brand-50 text-brand-700"
                      : "border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                >
                  <span className="block">FY {fy}</span>
                  <span className="block text-xs font-normal mt-0.5 opacity-70">
                    {fy === "2025-26" ? "Budget 2025 • AY 2026-27" : "AY 2025-26"}
                  </span>
                </button>
              ))}
            </div>
            {form.fy === "2025-26" && (
              <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg text-xs text-green-800">
                <strong>Budget 2025:</strong> Zero tax on income up to ₹12L (₹12.75L salaried after ₹75K standard deduction).
              </div>
            )}
          </section>

          {/* Salary components */}
          <section className="card">
            <SectionHeader
              title="Salary components (annual ₹)"
              subtitle="Find these on your salary slip or Form 16. All figures must be annual totals."
            />
            <div className="grid md:grid-cols-2 gap-4">
              <NumField label="Basic salary" value={form.basic} onChange={(v) => set("basic", v)} required tip={TIPS.basic} autoFilled={autoFilledKeys.has("basic")} />
              <NumField label="HRA received" value={form.hra} onChange={(v) => set("hra", v)} tip={TIPS.hra} tipDir="right" autoFilled={autoFilledKeys.has("hra")} />
              <NumField label="All other allowances" value={form.allowances} onChange={(v) => set("allowances", v)} tip={TIPS.allowances} autoFilled={autoFilledKeys.has("allowances")} />
              <NumField label="Bonus / variable pay" value={form.bonuses} onChange={(v) => set("bonuses", v)} tip={TIPS.bonuses} tipDir="right" autoFilled={autoFilledKeys.has("bonuses")} />
              <NumField label="Other income (FD interest, rent, etc.)" value={form.other_income} onChange={(v) => set("other_income", v)} tip={TIPS.other_income} />
              <NumField label="PF — employee contribution" value={form.pf} onChange={(v) => set("pf", v)} tip={TIPS.pf} tipDir="right" autoFilled={autoFilledKeys.has("pf")} />
              <NumField label="Professional tax" value={form.professional_tax} onChange={(v) => set("professional_tax", v)} tip={TIPS.professional_tax} autoFilled={autoFilledKeys.has("professional_tax")} />
            </div>
          </section>

          {/* Personal details */}
          <section className="card">
            <SectionHeader title="Personal details" subtitle="Affects your exemption limits." />
            <div className="space-y-3">
              <CheckField
                label="I am a senior citizen (60+ years)"
                sub="Higher basic exemption (₹3L) and higher 80D limit."
                checked={form.is_senior_citizen}
                onChange={(v) => set("is_senior_citizen", v)}
              />
              <CheckField
                label="My parents are senior citizens (60+)"
                sub="Increases 80D limit for parents' health insurance from ₹25K to ₹50K."
                checked={form.parents_senior_citizen}
                onChange={(v) => set("parents_senior_citizen", v)}
              />
            </div>
          </section>

          {/* HRA */}
          <section className="card">
            <SectionHeader
              title="HRA exemption"
              subtitle="Fill this only if you pay rent and receive HRA from your employer."
            />
            <div className="grid md:grid-cols-2 gap-4">
              <NumField label="Total rent paid this year" value={form.rent_paid} onChange={(v) => set("rent_paid", v)} tip={TIPS.rent_paid} />
              <CheckField
                label="I live in a metro city"
                sub="Mumbai, Delhi, Kolkata, Chennai — gets 50% (vs 40%) HRA cap."
                checked={form.metro}
                onChange={(v) => set("metro", v)}
                className="mt-0 md:mt-6"
              />
            </div>
          </section>

          {/* Deductions */}
          <section className="card">
            <SectionHeader
              title="Deductions (old regime only)"
              subtitle="These reduce taxable income only in old regime. New regime ignores them."
            />
            <div className="grid md:grid-cols-2 gap-4">
              <NumField label="80C investments (limit ₹1,50,000)" value={form.deductions.sec_80c} onChange={(v) => setDed("sec_80c", v)} tip={TIPS.sec_80c} />
              <NumField label="80D — self & family health insurance" value={form.deductions.sec_80d_self} onChange={(v) => setDed("sec_80d_self", v)} tip={TIPS.sec_80d_self} tipDir="right" />
              <NumField label="80D — parents' health insurance" value={form.deductions.sec_80d_parents} onChange={(v) => setDed("sec_80d_parents", v)} tip={TIPS.sec_80d_parents} />
              <NumField label="80CCD(1B) NPS extra (limit ₹50,000)" value={form.deductions.sec_80ccd_1b} onChange={(v) => setDed("sec_80ccd_1b", v)} tip={TIPS.sec_80ccd_1b} tipDir="right" />
              <NumField label="24(b) home loan interest (limit ₹2,00,000)" value={form.deductions.sec_24b_home_loan} onChange={(v) => setDed("sec_24b_home_loan", v)} tip={TIPS.sec_24b_home_loan} />
            </div>

            {!showAllDeductions ? (
              <button
                type="button"
                onClick={() => setShowAllDeductions(true)}
                className="mt-4 text-sm text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1"
              >
                <span>+</span> Show more deductions (80E, 80G, 80TTA, 80EEA)
              </button>
            ) : (
              <div className="mt-4 pt-4 border-t border-slate-100 grid md:grid-cols-2 gap-4">
                <NumField label="80E — education loan interest (no limit)" value={form.deductions.sec_80e} onChange={(v) => setDed("sec_80e", v)} tip={TIPS.sec_80e} />
                <NumField label="80G — eligible donation amount" value={form.deductions.sec_80g} onChange={(v) => setDed("sec_80g", v)} tip={TIPS.sec_80g} tipDir="right" />
                <NumField label="80TTA — savings bank interest (limit ₹10,000)" value={form.deductions.sec_80tta} onChange={(v) => setDed("sec_80tta", v)} tip={TIPS.sec_80tta} />
                <NumField label="80EEA — affordable housing loan interest" value={form.deductions.sec_80eea} onChange={(v) => setDed("sec_80eea", v)} tip={TIPS.sec_80eea} tipDir="right" />
                <button
                  type="button"
                  onClick={() => setShowAllDeductions(false)}
                  className="text-sm text-slate-500 hover:text-slate-700 col-span-full text-left"
                >
                  Hide extra deductions ▲
                </button>
              </div>
            )}
          </section>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">{error}</div>
          )}

          <div className="flex gap-3">
            <button className="btn btn-primary px-8 py-2.5" disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Calculating…
                </span>
              ) : "Calculate tax"}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => { setForm(EMPTY); setResult(null); setAutoFilledKeys(new Set()); }}
            >
              Reset
            </button>
          </div>
        </div>

        {/* Results panel */}
        <aside className="lg:col-span-1">
          <div className="sticky top-24 space-y-4">
            {result ? <ResultPanel result={result} router={router} /> : <EmptyResultCard />}
          </div>
        </aside>
      </form>
    </div>
  );
}

function CheckField({ label, sub, checked, onChange, className = "" }) {
  return (
    <label className={`flex items-start gap-3 cursor-pointer ${className}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 mt-0.5 accent-brand-600"
      />
      <div>
        <span className="text-sm font-medium text-slate-700">{label}</span>
        {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
      </div>
    </label>
  );
}

function ResultPanel({ result, router }) {
  const { recommendation, tax_old_regime, tax_new_regime, fy, ay, savings_tips = [] } = result;
  const best = recommendation.best_option;
  return (
    <>
      <div className="card bg-gradient-to-br from-brand-50 to-white ring-1 ring-brand-200">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">Recommendation</h3>
          <span className="text-xs text-slate-500">FY {fy}</span>
        </div>
        <p className="text-2xl font-bold mt-1 text-brand-700">
          {best === "old" ? "Old regime" : "New regime"}
        </p>
        <p className="text-sm text-slate-600 mt-1">Saves {fmt(recommendation.savings)}</p>
        <p className="text-xs text-slate-500 mt-2 leading-relaxed">{recommendation.reason}</p>
      </div>

      <RegimeCard title="Old regime" data={tax_old_regime} best={best === "old"} />
      <RegimeCard title="New regime" data={tax_new_regime} best={best === "new"} />

      {savings_tips.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-slate-800">Tax-saving tips</p>
          {savings_tips.map((tip) => (
            <TipCard key={tip.title} tip={tip} />
          ))}
        </div>
      )}

      <p className="text-center text-xs text-slate-400">
        AY {ay} · 4% cess included · Surcharge where applicable
      </p>

      <button type="button" className="btn btn-secondary w-full" onClick={() => { router.push("/dashboard"); router.refresh(); }}>
        View full dashboard →
      </button>
    </>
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
    <div className={`rounded-lg border p-3 ${colors[tip.color] || colors.slate}`}>
      <p className="text-sm font-semibold">{tip.title}</p>
      <p className="text-xs mt-1 opacity-90 leading-relaxed">{tip.detail}</p>
    </div>
  );
}

function EmptyResultCard() {
  return (
    <div className="card text-center py-10 border-dashed">
      <div className="text-3xl mb-3">⚖️</div>
      <p className="text-sm font-medium text-slate-700">Old vs New regime comparison</p>
      <p className="text-sm text-slate-500 mt-1">Fill the form and hit Calculate</p>
    </div>
  );
}

function RegimeCard({ title, data, best }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className={`card transition ${best ? "ring-2 ring-brand-500" : ""}`}>
      <div className="flex items-center justify-between">
        <h4 className="font-semibold">{title}</h4>
        {best && <span className="pill bg-brand-600 text-white">Best</span>}
      </div>
      <p className="text-2xl font-bold mt-1">{fmt(data.total_tax)}</p>
      <div className="text-sm mt-3 space-y-1">
        <Row label="Taxable income" value={fmt(data.taxable_income)} />
        <Row label="Base tax" value={fmt(data.base_tax)} />
        {data.surcharge > 0 && <Row label="Surcharge" value={fmt(data.surcharge)} />}
        <Row label="Cess (4%)" value={fmt(data.cess)} />
      </div>
      {data.deductions && Object.values(data.deductions).some((v) => v > 0) && (
        <button
          type="button"
          className="mt-3 text-xs text-brand-600 hover:text-brand-700 font-medium"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Hide deductions ▲" : "Show deductions ▼"}
        </button>
      )}
      {expanded && data.deductions && (
        <div className="mt-2 pt-2 border-t border-slate-100 space-y-1 text-xs">
          {Object.entries(data.deductions)
            .filter(([, v]) => v > 0)
            .map(([k, v]) => (
              <Row key={k} label={k.replace(/_/g, " ")} value={fmt(v)} />
            ))}
        </div>
      )}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-600 capitalize">{label}</span>
      <span className="font-medium text-slate-800">{value}</span>
    </div>
  );
}
