import { NextResponse } from "next/server";
import { calculateTax } from "@/lib/taxEngine";
import { getPfDetails } from "@/lib/pfService";
import { getInvestmentSuggestions } from "@/lib/investmentService";

export const runtime = "nodejs";

export async function POST(req) {
  try {
    const input = await req.json();
    const tax = calculateTax(input);
    const pf_details = getPfDetails({ basic: input.basic || 0, years_of_service: input.years_of_service || 3 });
    const investment_suggestions = getInvestmentSuggestions({
      pf: input.pf || 0,
      deductions: input.deductions || {},
    });

    return NextResponse.json({
      ok: true,
      ...tax,
      pf_details,
      investment_suggestions,
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err?.message || "Calculation failed" }, { status: 500 });
  }
}
