// Salary slip text extractor.
// Handles:
//  - key:value style ("Basic: 50000")
//  - tabular rows ("Basic Salary        50,000.00")
//  - Earnings/Deductions split sections
//  - wide aliases (EPF, Provident Fund, PF, VPF; HRA, House Rent; Conveyance; etc.)
//  - annual vs monthly detection (if "Monthly" header present, multiply by 12)
//  - totals like "Gross Earnings", "CTC"

const NUM = "([₹rsinr.\\s]*[\\-+]?\\s*[\\d][\\d,]*(?:\\.\\d+)?)";

const FIELDS = [
  {
    key: "basic",
    aliases: [
      "basic salary",
      "basic pay",
      "basic wages",
      "basic",
    ],
  },
  {
    key: "hra",
    aliases: [
      "house rent allowance",
      "hra",
      "house rent",
      "rent allowance",
    ],
  },
  {
    key: "allowances",
    aliases: [
      "special allowance",
      "other allowances",
      "other allowance",
      "conveyance allowance",
      "conveyance",
      "transport allowance",
      "medical allowance",
      "lta",
      "leave travel allowance",
      "city compensatory allowance",
      "cca",
      "dearness allowance",
      "da",
      "allowances",
    ],
    sum: true, // sum all matched aliases
  },
  {
    key: "bonuses",
    aliases: [
      "bonus",
      "performance bonus",
      "annual bonus",
      "incentive",
      "variable pay",
      "ex-gratia",
      "ex gratia",
      "joining bonus",
    ],
    sum: true,
  },
  {
    key: "pf",
    aliases: [
      "provident fund",
      "employee pf",
      "employee provident fund",
      "epf",
      "pf deduction",
      "pf",
      "vpf",
    ],
  },
  {
    key: "professional_tax",
    aliases: [
      "professional tax",
      "p.tax",
      "p tax",
      "ptax",
      "prof. tax",
      "prof tax",
    ],
  },
  {
    key: "gross",
    aliases: ["gross earnings", "gross salary", "gross pay", "total earnings", "total gross"],
  },
  {
    key: "ctc",
    aliases: ["ctc", "cost to company", "annual ctc"],
  },
];

function toNumber(s) {
  if (s == null) return null;
  const cleaned = String(s).replace(/[₹rsinr\s,]/gi, "").replace(/[^\d.\-]/g, "");
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : null;
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Build regex that matches "<alias> <separator> <number>" OR line with alias + number at end.
function buildPatterns(alias) {
  const a = escapeRegex(alias);
  return [
    // "alias: 50,000.00"   /   "alias - 50000"   /   "alias = 50000"
    new RegExp(`\\b${a}\\b[^\\n\\r]*?[:\\-=]\\s*${NUM}`, "i"),
    // tabular: "alias       50,000.00"  (alias followed by whitespace then number, allowing intervening words/codes)
    new RegExp(`\\b${a}\\b[^\\n\\r\\d]{0,40}${NUM}(?=[\\s\\n\\r]|$)`, "i"),
  ];
}

function detectFrequency(text) {
  const lower = text.toLowerCase();
  // Payslip for a month is usually monthly. Tax-projection / CTC letters are annual.
  if (/(month\s*of|pay\s*period|for\s*the\s*month|monthly\s*salary|monthly\s*earnings)/i.test(text)) return "monthly";
  if (/(annual\s*ctc|annual\s*gross|per\s*annum|p\.a\.|yearly)/i.test(text)) return "annual";
  // Heuristic: small basic (<1L) likely monthly.
  return "unknown";
}

function extractFieldValue(text, field) {
  const values = [];
  for (const alias of field.aliases) {
    for (const re of buildPatterns(alias)) {
      const m = text.match(re);
      if (m) {
        const n = toNumber(m[1]);
        if (n != null && n > 0) {
          values.push({ alias, value: n });
          if (!field.sum) break;
        }
      }
    }
    if (values.length && !field.sum) break;
  }
  if (!values.length) return null;
  if (field.sum) {
    // de-dup by alias to avoid double-counting same header matched twice
    const seen = new Set();
    let sum = 0;
    for (const v of values) {
      if (seen.has(v.alias)) continue;
      seen.add(v.alias);
      sum += v.value;
    }
    return sum;
  }
  return values[0].value;
}

export function parseSalarySlipText(text) {
  if (!text || typeof text !== "string") {
    return { extracted: {}, missing: FIELDS.map((f) => f.key), raw_text: "", frequency: "unknown" };
  }
  // Normalize: collapse multiple spaces, keep line breaks (tabular parsing depends on them).
  const normalized = text.replace(/[ \t]+/g, " ").replace(/\r/g, "");
  const frequency = detectFrequency(normalized);

  const extracted = {};
  const missing = [];

  for (const field of FIELDS) {
    const v = extractFieldValue(normalized, field);
    if (v == null) {
      if (["basic", "hra", "allowances", "bonuses", "pf", "professional_tax"].includes(field.key)) {
        missing.push(field.key);
      }
    } else {
      extracted[field.key] = Math.round(v);
    }
  }

  // If gross detected but components missing, keep gross as allowances fallback is too aggressive — expose it.
  // If monthly slip, annualize common fields.
  const multiplier = frequency === "monthly" ? 12 : 1;
  const annualized = {};
  for (const [k, v] of Object.entries(extracted)) {
    annualized[k] = Math.round(v * multiplier);
  }

  return {
    extracted: annualized,
    extracted_raw: extracted,
    missing,
    frequency,
    multiplier,
    raw_text: text.slice(0, 3000),
  };
}

export async function parsePdfBuffer(buffer) {
  const pdfParse = (await import("pdf-parse")).default;
  const data = await pdfParse(buffer);
  return parseSalarySlipText(data.text || "");
}
