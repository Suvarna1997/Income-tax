import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { getProfile, saveProfile } from "@/lib/userStore";

export const runtime = "nodejs";

export async function GET() {
  const user = getAuthUser();
  if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ ok: true, profile: getProfile(user.id) || {} });
}

export async function PUT(req) {
  const user = getAuthUser();
  if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const saved = saveProfile(user.id, body);
  return NextResponse.json({ ok: true, profile: saved });
}
