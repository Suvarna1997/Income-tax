import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { createUser, findUserByEmail } from "@/lib/userStore";
import { signToken, setAuthCookie } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req) {
  try {
    const { name, email, password } = await req.json();
    if (!name || !email || !password) {
      return NextResponse.json({ ok: false, error: "Name, email and password required" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ ok: false, error: "Password must be at least 6 characters" }, { status: 400 });
    }
    if (findUserByEmail(email)) {
      return NextResponse.json({ ok: false, error: "Email already registered" }, { status: 409 });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const id = crypto.randomUUID();
    createUser({ id, name, email, passwordHash });
    const token = signToken({ id, email, name });
    setAuthCookie(null, token);
    return NextResponse.json({ ok: true, user: { id, email, name } });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e?.message || "Registration failed" }, { status: 500 });
  }
}
