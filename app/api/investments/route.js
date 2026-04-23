import { NextResponse } from "next/server";
import { getInvestmentSuggestions } from "@/lib/investmentService";

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const suggestions = getInvestmentSuggestions({
    pf: body.pf || 0,
    deductions: body.deductions || {},
  });
  return NextResponse.json({ ok: true, suggestions });
}

export async function GET() {
  return NextResponse.json({ ok: true, suggestions: getInvestmentSuggestions({}) });
}
