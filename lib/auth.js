import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { findUserById } from "./userStore";

const SECRET = process.env.AUTH_SECRET || "dev-insecure-secret-change-me";
const COOKIE_NAME = "taxwise_token";
const EXPIRES_IN = "7d";

export function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email, name: user.name }, SECRET, { expiresIn: EXPIRES_IN });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET);
  } catch {
    return null;
  }
}

export function setAuthCookie(res, token) {
  // Next 14 server actions/routes: cookies() API
  const store = cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearAuthCookie() {
  const store = cookies();
  store.set(COOKIE_NAME, "", { httpOnly: true, path: "/", maxAge: 0 });
}

export function getAuthUser() {
  const store = cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const claims = verifyToken(token);
  if (!claims) return null;
  const user = findUserById(claims.sub);
  if (!user) return null;
  return { id: user.id, email: user.email, name: user.name };
}

export const AUTH_COOKIE = COOKIE_NAME;
