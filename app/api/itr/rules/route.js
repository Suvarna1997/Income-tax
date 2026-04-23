import { NextResponse } from "next/server";
import { getRules } from "@/lib/taxEngine";

export async function GET() {
  return NextResponse.json({ ok: true, rules: getRules() });
}
