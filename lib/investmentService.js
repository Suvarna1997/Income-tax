import { DEDUCTION_LIMITS } from "./taxEngine.js";

// Rule-based suggestions based on remaining deduction headroom.
export function getInvestmentSuggestions({ pf = 0, deductions = {} } = {}) {
  const used_80c = Math.min((deductions.sec_80c || 0) + pf, DEDUCTION_LIMITS.sec_80c);
  const remaining_80c = Math.max(0, DEDUCTION_LIMITS.sec_80c - used_80c);

  const used_80d = Math.min(deductions.sec_80d || 0, DEDUCTION_LIMITS.sec_80d);
  const remaining_80d = Math.max(0, DEDUCTION_LIMITS.sec_80d - used_80d);

  const used_80ccd1b = Math.min(deductions.sec_80ccd_1b || 0, DEDUCTION_LIMITS.sec_80ccd_1b);
  const remaining_80ccd1b = Math.max(0, DEDUCTION_LIMITS.sec_80ccd_1b - used_80ccd1b);

  const suggestions = [];

  if (remaining_80c > 0) {
    suggestions.push({
      section: "80C",
      remaining_limit: remaining_80c,
      options: [
        { name: "PPF (Public Provident Fund)", risk: "Low", lock_in: "15 years", returns: "~7.1%" },
        { name: "ELSS (Equity-Linked Saving Scheme)", risk: "Medium-High", lock_in: "3 years", returns: "~12-15%" },
        { name: "LIC / Life Insurance Premium", risk: "Low", lock_in: "Policy term", returns: "~5-6%" },
        { name: "5-Year Tax Saver FD", risk: "Low", lock_in: "5 years", returns: "~6.5-7%" },
      ],
      note: `You can still save up to ₹${remaining_80c.toLocaleString("en-IN")} under 80C this year.`,
    });
  }

  if (remaining_80d > 0) {
    suggestions.push({
      section: "80D",
      remaining_limit: remaining_80d,
      options: [
        { name: "Self + Family Health Insurance", risk: "N/A", lock_in: "1 year", returns: "Health cover" },
      ],
      note: `Health insurance up to ₹${remaining_80d.toLocaleString("en-IN")} qualifies under 80D (add ₹50k if parents are senior citizens).`,
    });
  }

  if (remaining_80ccd1b > 0) {
    suggestions.push({
      section: "80CCD(1B)",
      remaining_limit: remaining_80ccd1b,
      options: [
        { name: "NPS (National Pension System) Tier-1", risk: "Medium", lock_in: "Till age 60", returns: "~9-11%" },
      ],
      note: `Extra ₹${remaining_80ccd1b.toLocaleString("en-IN")} deduction over and above 80C if invested in NPS.`,
    });
  }

  if (suggestions.length === 0) {
    suggestions.push({
      section: "ALL",
      remaining_limit: 0,
      options: [],
      note: "You have maxed out common deduction sections. Consider home loan interest (24B) or donations (80G) if applicable.",
    });
  }

  return suggestions;
}
