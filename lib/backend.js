// Proxy helper: forwards request to the Node backend and relays Set-Cookie back.
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5000";

function buildCookieHeader() {
  const store = cookies();
  return store
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");
}

export async function proxyJSON(method, path, body) {
  const res = await fetch(`${BACKEND_URL}${path}`, {
    method,
    headers: {
      "content-type": "application/json",
      cookie: buildCookieHeader(),
    },
    body: body == null ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  return relay(res);
}

export async function proxyForm(path, formData) {
  const res = await fetch(`${BACKEND_URL}${path}`, {
    method: "POST",
    headers: { cookie: buildCookieHeader() },
    body: formData,
    cache: "no-store",
  });
  return relay(res);
}

export async function proxyGet(path) {
  const res = await fetch(`${BACKEND_URL}${path}`, {
    method: "GET",
    headers: { cookie: buildCookieHeader() },
    cache: "no-store",
  });
  return relay(res);
}

async function relay(res) {
  const contentType = res.headers.get("content-type") || "";
  let payload;
  if (contentType.includes("application/json")) payload = await res.json().catch(() => ({}));
  else payload = await res.text();

  const out = typeof payload === "string"
    ? new NextResponse(payload, { status: res.status })
    : NextResponse.json(payload, { status: res.status });

  // Forward Set-Cookie headers (auth login/register/logout).
  const setCookies = res.headers.getSetCookie?.() || [];
  for (const c of setCookies) out.headers.append("set-cookie", c);
  if (!setCookies.length) {
    const single = res.headers.get("set-cookie");
    if (single) out.headers.append("set-cookie", single);
  }
  return out;
}
