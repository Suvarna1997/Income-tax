// Indian income tax engine — FY 2024-25 / AY 2025-26 (rule-based).
// Salaried individual below 60. Surcharge + cess included.

const STANDARD_DEDUCTION_OLD = 50000;
const STANDARD_DEDUCTION_NEW = 75000;
const CESS_RATE = 0.04;

const OLD_REGIME_SLABS = [
  { upto: 250000, rate: 0 },
  { upto: 500000, rate: 0.05 },
  { upto: 1000000, rate: 0.2 },
  { upto: Infinity, rate: 0.3 },
];

const NEW_REGIME_SLABS = [
  { upto: 300000, rate: 0 },
  { upto: 700000, rate: 0.05 },
  { upto: 1000000, rate: 0.1 },
  { upto: 1200000, rate: 0.15 },
  { upto: 1500000, rate: 0.2 },
  { upto: Infinity, rate: 0.3 },
];

const DEDUCTION_LIMITS = {
  sec_80c: 150000,
  sec_80d: 25000,
  sec_80ccd_1b: 50000,
  sec_24b_home_loan: 200000,
};

function applySlabs(taxable, slabs) {
  let tax = 0;
  let prev = 0;
  for (const slab of slabs) {
    if (taxable <= prev) break;
    const chunk = Math.min(taxable, slab.upto) - prev;
    tax += chunk * slab.rate;
    prev = slab.upto;
  }
  return tax;
}

function surcharge(tax, taxable) {
  let rate = 0;
  if (taxable > 50000000) rate = 0.37;
  else if (taxable > 20000000) rate = 0.25;
  else if (taxable > 10000000) rate = 0.15;
  else if (taxable > 5000000) rate = 0.1;
  return tax * rate;
}

function round(n) {
  return Math.round(n);
}

function computeHraExemption({ basic, hra, rent_paid, metro }) {
  if (!hra || !rent_paid) return 0;
  const ten_percent_basic = 0.1 * basic;
  const metro_cap = (metro ? 0.5 : 0.4) * basic;
  const excess = Math.max(0, rent_paid - ten_percent_basic);
  return Math.max(0, Math.min(hra, metro_cap, excess));
}

export function calculateTax(input) {
  const {
    basic = 0,
    hra = 0,
    allowances = 0,
    bonuses = 0,
    pf = 0,
    professional_tax = 0,
    rent_paid = 0,
    metro = false,
    deductions = {},
  } = input;

  const gross = basic + hra + allowances + bonuses;

  // OLD regime
  const hra_exempt = computeHraExemption({ basic, hra, rent_paid, metro });
  const ded_80c = Math.min((deductions.sec_80c || 0) + pf, DEDUCTION_LIMITS.sec_80c);
  const ded_80d = Math.min(deductions.sec_80d || 0, DEDUCTION_LIMITS.sec_80d);
  const ded_80ccd1b = Math.min(deductions.sec_80ccd_1b || 0, DEDUCTION_LIMITS.sec_80ccd_1b);
  const ded_24b = Math.min(deductions.sec_24b_home_loan || 0, DEDUCTION_LIMITS.sec_24b_home_loan);

  const old_deductions = {
    standard_deduction: STANDARD_DEDUCTION_OLD,
    hra_exemption: round(hra_exempt),
    professional_tax,
    sec_80c: ded_80c,
    sec_80d: ded_80d,
    sec_80ccd_1b: ded_80ccd1b,
    sec_24b_home_loan: ded_24b,
  };
  const old_total_ded = Object.values(old_deductions).reduce((a, b) => a + b, 0);
  const old_taxable = Math.max(0, gross - old_total_ded);
  let old_tax = applySlabs(old_taxable, OLD_REGIME_SLABS);
  if (old_taxable <= 500000) old_tax = 0; // 87A rebate
  const old_sur = surcharge(old_tax, old_taxable);
  const old_cess = (old_tax + old_sur) * CESS_RATE;
  const old_total = round(old_tax + old_sur + old_cess);

  // NEW regime — only standard deduction allowed
  const new_deductions = { standard_deduction: STANDARD_DEDUCTION_NEW };
  const new_taxable = Math.max(0, gross - STANDARD_DEDUCTION_NEW);
  let new_tax = applySlabs(new_taxable, NEW_REGIME_SLABS);
  if (new_taxable <= 700000) new_tax = 0; // 87A rebate new regime
  const new_sur = surcharge(new_tax, new_taxable);
  const new_cess = (new_tax + new_sur) * CESS_RATE;
  const new_total = round(new_tax + new_sur + new_cess);

  const best = old_total <= new_total ? "old" : "new";
  const savings = Math.abs(old_total - new_total);

  return {
    summary: {
      gross_income: round(gross),
      taxable_income_old: round(old_taxable),
      taxable_income_new: round(new_taxable),
      total_deductions_old: round(old_total_ded),
    },
    tax_old_regime: {
      total_tax: old_total,
      base_tax: round(old_tax),
      surcharge: round(old_sur),
      cess: round(old_cess),
      taxable_income: round(old_taxable),
      deductions: old_deductions,
    },
    tax_new_regime: {
      total_tax: new_total,
      base_tax: round(new_tax),
      surcharge: round(new_sur),
      cess: round(new_cess),
      taxable_income: round(new_taxable),
      deductions: new_deductions,
    },
    recommendation: {
      best_option: best,
      savings: round(savings),
      reason:
        best === "old"
          ? `Old regime saves ₹${round(savings).toLocaleString("en-IN")} because your deductions (80C, HRA, etc.) outweigh the lower slab rates of the new regime.`
          : `New regime saves ₹${round(savings).toLocaleString("en-IN")} because its lower slab rates beat the deductions you qualify for in the old regime.`,
    },
  };
}

export function getRules() {
  return {
    fy: "2024-25",
    ay: "2025-26",
    old_regime: {
      slabs: OLD_REGIME_SLABS,
      standard_deduction: STANDARD_DEDUCTION_OLD,
      rebate_87a_limit: 500000,
    },
    new_regime: {
      slabs: NEW_REGIME_SLABS,
      standard_deduction: STANDARD_DEDUCTION_NEW,
      rebate_87a_limit: 700000,
    },
    deduction_limits: DEDUCTION_LIMITS,
    cess_rate: CESS_RATE,
  };
}

export { DEDUCTION_LIMITS };
