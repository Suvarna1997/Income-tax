import { NextResponse } from "next/server";
import { getPfDetails } from "@/lib/pfService";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const basic = parseFloat(searchParams.get("basic") || "0");
  const years = parseInt(searchParams.get("years") || "3", 10);
  return NextResponse.json({ ok: true, ...getPfDetails({ basic, years_of_service: years }) });
}
