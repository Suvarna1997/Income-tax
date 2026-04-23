import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { findUserByEmail } from "@/lib/userStore";
import { signToken, setAuthCookie } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req) {
  try {
    const { email, password } = await req.json();
    const user = findUserByEmail(email || "");
    if (!user) return NextResponse.json({ ok: false, error: "Invalid email or password" }, { status: 401 });
    const match = await bcrypt.compare(password || "", user.passwordHash);
    if (!match) return NextResponse.json({ ok: false, error: "Invalid email or password" }, { status: 401 });
    const token = signToken(user);
    setAuthCookie(null, token);
    return NextResponse.json({ ok: true, user: { id: user.id, email: user.email, name: user.name } });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e?.message || "Login failed" }, { status: 500 });
  }
}
