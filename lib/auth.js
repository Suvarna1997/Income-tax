// JWT cookie verification only. User store lives in the backend (MongoDB).
// Layout reads cookies server-side and trusts the JWT signed by the backend
// (shared AUTH_SECRET).
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const SECRET = process.env.AUTH_SECRET || "dev-insecure-secret-change-me";
const COOKIE_NAME = process.env.AUTH_COOKIE_NAME || "taxwise_token";

export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET);
  } catch {
    return null;
  }
}

export function getAuthUser() {
  const store = cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const claims = verifyToken(token);
  if (!claims) return null;
  return { id: claims.sub, email: claims.email, name: claims.name };
}

export const AUTH_COOKIE = COOKIE_NAME;
