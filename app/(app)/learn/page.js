"use client";

import Link from "next/link";
import { useState } from "react";

function Section({ id, title, icon, children }) {
  return (
    <section id={id} className="card space-y-4 scroll-mt-24">
      <div className="flex items-center gap-3">
        <span className="text-2xl">{icon}</span>
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
      </div>
      <div className="text-slate-700 space-y-3 text-sm leading-relaxed">{children}</div>
    </section>
  );
}

function Callout({ type = "info", children }) {
  const styles = {
    info: "bg-blue-50 border-blue-200 text-blue-900",
    tip: "bg-green-50 border-green-200 text-green-900",
    warning: "bg-amber-50 border-amber-200 text-amber-900",
  };
  return (
    <div className={`border rounded-lg p-3 text-sm ${styles[type]}`}>{children}</div>
  );
}

function SlabTable({ slabs, label }) {
  return (
    <div>
      <p className="font-semibold mb-2">{label}</p>
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-slate-50">
            <th className="text-left p-2 border border-slate-200 font-medium">Income range</th>
            <th className="text-right p-2 border border-slate-200 font-medium">Tax rate</th>
          </tr>
        </thead>
        <tbody>
          {slabs.map((s, i) => (
            <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-slate-50"}>
              <td className="p-2 border border-slate-200">{s.range}</td>
              <td className="text-right p-2 border border-slate-200 font-medium">{s.rate}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Glossary() {
  const terms = [
    { term: "AY (Assessment Year)", def: "The year in which you file your income tax return. For income earned in FY 2025-26 (April 2025–March 2026), the AY is 2026-27." },
    { term: "FY (Financial Year)", def: "The year in which you earn income. India's financial year runs April 1 to March 31. So FY 2025-26 = April 2025 to March 2026." },
    { term: "TDS (Tax Deducted at Source)", def: "Tax your employer deducts from your salary each month and deposits with the government on your behalf. Shown on your payslip." },
    { term: "Form 16", def: "A certificate issued by your employer every year (by June 15). It shows your total salary paid and TDS deducted. This is the main document for filing ITR." },
    { term: "Form 26AS", def: "A statement on the income tax portal that shows all TDS deducted on your PAN from all sources. Always verify this before filing." },
    { term: "ITR (Income Tax Return)", def: "The form you file with the Income Tax Department declaring your income, deductions, and tax liability. Due date: July 31 (for most salaried individuals)." },
    { term: "Section 87A Rebate", def: "A full tax rebate for taxpayers with income below a threshold. Under new regime FY 2025-26: no tax if income ≤ ₹12L." },
    { term: "Standard Deduction", def: "A flat deduction from salary income — no proof required. ₹75,000 in new regime, ₹50,000 in old regime (FY 2025-26)." },
    { term: "HRA Exemption", def: "Part of HRA received from employer is tax-free if you pay rent. Calculated as the minimum of: actual HRA, 50%/40% of basic, rent paid minus 10% of basic." },
    { term: "Cess", def: "4% surcharge added on top of income tax. Called 'Health and Education Cess'. E.g. if tax = ₹10,000, cess = ₹400." },
    { term: "Surcharge", def: "Extra tax on high earners. Applies if taxable income exceeds ₹50L. Rates: 10% (50L-1Cr), 15% (1-2Cr), 25% (2-5Cr), max 25% in new regime." },
    { term: "CTC (Cost to Company)", def: "Total amount the employer spends on you, including PF contribution, gratuity, etc. Your take-home salary is less than CTC." },
    { term: "Gross Salary", def: "Basic + HRA + all allowances + bonuses. Before any deductions. What you use for tax calculation." },
    { term: "Net Salary / Take-home", def: "Gross salary minus all deductions (PF, professional tax, TDS). What hits your bank account." },
    { term: "Old vs New Regime", def: "Two parallel tax systems. Old regime has higher rates but lets you claim many deductions. New regime has lower rates but almost no deductions allowed." },
  ];

  const [search, setSearch] = useState("");
  const filtered = search
    ? terms.filter((t) => t.term.toLowerCase().includes(search.toLowerCase()) || t.def.toLowerCase().includes(search.toLowerCase()))
    : terms;

  return (
    <div className="space-y-3">
      <input
        className="input"
        placeholder="Search terms..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <div className="space-y-2">
        {filtered.map((t) => (
          <div key={t.term} className="border border-slate-200 rounded-lg p-3">
            <p className="font-semibold text-slate-900">{t.term}</p>
            <p className="text-slate-600 mt-1 text-sm">{t.def}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const SECTIONS = [
  { id: "basics", label: "What is income tax?" },
  { id: "fy-ay", label: "FY vs AY" },
  { id: "regimes", label: "Old vs New regime" },
  { id: "deductions", label: "Key deductions" },
  { id: "form16", label: "Form 16 guide" },
  { id: "checklist", label: "Filing checklist" },
  { id: "dates", label: "Important dates" },
  { id: "glossary", label: "Glossary" },
];

export default function LearnPage() {
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="section-title">Beginner's tax guide</h1>
        <p className="section-sub">Everything you need to know about Indian income tax — in plain language.</p>
      </div>

      {/* Quick nav */}
      <div className="card p-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Jump to</p>
        <div className="flex flex-wrap gap-2">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="pill bg-slate-100 text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition">
              {s.label}
            </a>
          ))}
        </div>
      </div>

      <Section id="basics" title="What is income tax?" icon="📋">
        <p>
          Income tax is a tax the Indian government collects on money you earn. If you earn above a certain amount in a financial year, you must pay tax and file a return.
        </p>
        <p>
          For salaried employees, your employer deducts tax (called TDS) from your salary each month and pays it to the government. But you still need to file an Income Tax Return (ITR) to confirm your income and claim any refunds.
        </p>
        <Callout type="tip">
          <strong>Good news:</strong> Under the new tax regime for FY 2025-26, if your income is ₹12 lakh or less (₹12.75L after standard deduction), you pay zero income tax.
        </Callout>
        <p>
          The Income Tax Department keeps track of your taxes via your PAN (Permanent Account Number). Everything — salary, bank interest, mutual fund gains — is linked to your PAN.
        </p>
      </Section>

      <Section id="fy-ay" title="Financial Year vs Assessment Year" icon="📅">
        <p>
          This is confusing for beginners. Here's the simple version:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="text-left p-2 border border-slate-200">Term</th>
                <th className="text-left p-2 border border-slate-200">Meaning</th>
                <th className="text-left p-2 border border-slate-200">Example</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-2 border border-slate-200 font-medium">FY (Financial Year)</td>
                <td className="p-2 border border-slate-200">When you earn the money</td>
                <td className="p-2 border border-slate-200">April 2025 – March 2026 = FY 2025-26</td>
              </tr>
              <tr className="bg-slate-50">
                <td className="p-2 border border-slate-200 font-medium">AY (Assessment Year)</td>
                <td className="p-2 border border-slate-200">When you file the tax return</td>
                <td className="p-2 border border-slate-200">July 2026 filing = AY 2026-27</td>
              </tr>
            </tbody>
          </table>
        </div>
        <Callout type="info">
          For income earned in <strong>FY 2025-26</strong>, you file your return in <strong>AY 2026-27</strong> (before July 31, 2026).
        </Callout>
      </Section>

      <Section id="regimes" title="Old regime vs New regime" icon="⚖️">
        <p>
          India has two tax systems running in parallel. You pick one every year when filing your return.
        </p>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="border border-slate-200 rounded-xl p-4">
            <p className="font-semibold text-slate-900 mb-1">Old regime</p>
            <ul className="list-disc ml-4 space-y-1 text-slate-600">
              <li>Higher tax rates</li>
              <li>Many deductions allowed (80C, HRA, 80D, etc.)</li>
              <li>Good if you have significant investments, home loan, or rent</li>
              <li>More paperwork / proofs needed</li>
            </ul>
          </div>
          <div className="border border-brand-200 bg-brand-50 rounded-xl p-4">
            <p className="font-semibold text-brand-900 mb-1">New regime (default)</p>
            <ul className="list-disc ml-4 space-y-1 text-slate-700">
              <li>Lower tax rates (especially FY 2025-26)</li>
              <li>Only standard deduction (₹75,000) allowed</li>
              <li>Better for most people with income ≤ ₹12L</li>
              <li>Simple — no need to collect proofs</li>
            </ul>
          </div>
        </div>

        <SlabTable
          label="New regime — FY 2025-26 (Budget 2025)"
          slabs={[
            { range: "Up to ₹4,00,000", rate: "0%" },
            { range: "₹4,00,001 – ₹8,00,000", rate: "5%" },
            { range: "₹8,00,001 – ₹12,00,000", rate: "10%" },
            { range: "₹12,00,001 – ₹16,00,000", rate: "15%" },
            { range: "₹16,00,001 – ₹20,00,000", rate: "20%" },
            { range: "₹20,00,001 – ₹24,00,000", rate: "25%" },
            { range: "Above ₹24,00,000", rate: "30%" },
          ]}
        />
        <SlabTable
          label="Old regime — FY 2025-26"
          slabs={[
            { range: "Up to ₹2,50,000", rate: "0%" },
            { range: "₹2,50,001 – ₹5,00,000", rate: "5%" },
            { range: "₹5,00,001 – ₹10,00,000", rate: "20%" },
            { range: "Above ₹10,00,000", rate: "30%" },
          ]}
        />
        <Callout type="tip">
          <strong>Quick rule:</strong> If your deductions (80C + HRA + others) exceed ₹3.75L/year, old regime is usually better. Use the calculator to find out exactly.
        </Callout>
      </Section>

      <Section id="deductions" title="Key deductions (old regime)" icon="💰">
        <p>Deductions reduce your taxable income. Each has a cap and specific eligible investments/expenses.</p>

        {[
          {
            section: "Section 80C — ₹1,50,000 limit",
            items: [
              "Employee PF contribution",
              "ELSS mutual funds (3-year lock-in)",
              "PPF (Public Provident Fund)",
              "Life insurance premiums",
              "Home loan principal repayment",
              "5-year tax saver FD",
              "NSC (National Savings Certificate)",
              "Children's tuition fees (up to 2 children)",
            ],
          },
          {
            section: "Section 80D — Health insurance",
            items: [
              "Self + family premium: up to ₹25,000 (₹50,000 if you're a senior citizen)",
              "Parents' premium: additional ₹25,000 (₹50,000 if parents are senior citizens)",
              "Preventive health check-up: ₹5,000 within overall 80D limit",
            ],
          },
          {
            section: "Section 80CCD(1B) — NPS extra deduction",
            items: [
              "NPS Tier-1 contribution: additional ₹50,000 OVER AND ABOVE 80C limit",
              "Total possible 80C + NPS deduction = ₹2,00,000",
            ],
          },
          {
            section: "Section 24(b) — Home loan interest",
            items: [
              "Self-occupied property: max ₹2,00,000/year",
              "Let-out property: unlimited (but losses have set-off rules)",
            ],
          },
          {
            section: "Section 80E — Education loan interest",
            items: [
              "No upper limit on interest deduction",
              "Available for 8 consecutive years from first repayment",
              "Only interest portion qualifies, not principal",
            ],
          },
          {
            section: "Section 80TTA / 80TTB — Savings interest",
            items: [
              "80TTA: Savings bank interest up to ₹10,000 (for non-senior citizens)",
              "80TTB: Bank/post office interest up to ₹50,000 (for senior citizens only)",
            ],
          },
        ].map((d) => (
          <div key={d.section} className="border border-slate-200 rounded-lg p-4">
            <p className="font-semibold text-slate-900 mb-2">{d.section}</p>
            <ul className="list-disc ml-4 space-y-1 text-slate-600">
              {d.items.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </div>
        ))}

        <Callout type="warning">
          None of these deductions apply to new regime (except standard deduction ₹75,000 and NPS employer contribution under 80CCD(2)).
        </Callout>
      </Section>

      <Section id="form16" title="Understanding Form 16" icon="📃">
        <p>
          Form 16 is the most important document for salaried employees. Your employer must issue it by <strong>June 15</strong> every year.
        </p>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="border border-slate-200 rounded-lg p-4">
            <p className="font-semibold mb-2">Part A</p>
            <ul className="list-disc ml-4 space-y-1 text-slate-600">
              <li>Employer's TAN and PAN</li>
              <li>Quarterly TDS deducted and deposited</li>
              <li>Generated from TRACES portal (government)</li>
            </ul>
          </div>
          <div className="border border-slate-200 rounded-lg p-4">
            <p className="font-semibold mb-2">Part B</p>
            <ul className="list-disc ml-4 space-y-1 text-slate-600">
              <li>Detailed salary breakup (basic, HRA, allowances)</li>
              <li>All deductions claimed (80C, 80D, etc.)</li>
              <li>Taxable income and tax calculation</li>
            </ul>
          </div>
        </div>
        <Callout type="tip">
          <strong>Pro tip:</strong> Always cross-check Form 16 figures with Form 26AS on the income tax portal. If TDS shown doesn't match, contact your employer's payroll team.
        </Callout>
        <p>
          When filing ITR, pre-filled data in the income tax portal pulls from Form 16 and Form 26AS automatically. Just review and verify.
        </p>
      </Section>

      <Section id="checklist" title="Filing checklist" icon="✅">
        <p>Documents and information you need before filing ITR:</p>
        <div className="space-y-2">
          {[
            { cat: "Identity", items: ["PAN card", "Aadhaar (linked to PAN)", "Bank account details (for refund)"] },
            { cat: "Income documents", items: ["Form 16 (from employer)", "Salary slips for full year", "Form 26AS from income tax portal", "Interest certificates from banks (FDs, savings)"] },
            { cat: "Deduction proofs (old regime)", items: ["80C investment receipts (PPF passbook, ELSS statement, LIC)", "Health insurance premium receipts (80D)", "Home loan interest certificate (24b)", "Rent receipts + landlord PAN if rent > ₹1L/year (for HRA)"] },
            { cat: "Other income", items: ["Property rental income details", "Capital gains statement from broker", "Any other income sources"] },
          ].map((c) => (
            <div key={c.cat} className="border border-slate-200 rounded-lg p-3">
              <p className="font-semibold text-slate-900 mb-2">{c.cat}</p>
              <ul className="space-y-1">
                {c.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-slate-600">
                    <span className="text-green-500 mt-0.5 flex-shrink-0">☐</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="dates" title="Important dates" icon="🗓️">
        {[
          { date: "June 15, 2026", event: "Employer issues Form 16 for FY 2025-26" },
          { date: "July 31, 2026", event: "ITR filing due date for salaried individuals (non-audit) — FY 2025-26" },
          { date: "October 31, 2026", event: "Due date for businesses / audit cases" },
          { date: "December 31, 2026", event: "Belated ITR filing (with penalty) — last chance for FY 2025-26" },
          { date: "March 31 (every year)", event: "Last day to make tax-saving investments for that FY (80C, 80D, NPS)" },
          { date: "March 15 (every year)", event: "Advance tax deadline — 100% advance tax due for self-employed/freelancers" },
        ].map((d) => (
          <div key={d.date} className="flex gap-4">
            <div className="w-36 flex-shrink-0 font-semibold text-brand-700 text-sm">{d.date}</div>
            <div className="text-slate-700 text-sm">{d.event}</div>
          </div>
        ))}
        <Callout type="warning">
          Filing after July 31 attracts a late fee: ₹5,000 (₹1,000 if income ≤ ₹5L). File on time!
        </Callout>
      </Section>

      <Section id="glossary" title="Tax glossary" icon="📖">
        <Glossary />
      </Section>

      <div className="card bg-brand-50 border-brand-200 text-center py-8">
        <p className="text-xl font-bold text-brand-900 mb-2">Ready to calculate your tax?</p>
        <p className="text-sm text-brand-700 mb-4">Use the calculator to compare old and new regime for FY 2025-26.</p>
        <Link href="/tax-calculator" className="btn btn-primary">
          Open tax calculator →
        </Link>
      </div>
    </div>
  );
}
