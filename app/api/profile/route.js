import { proxyGet, proxyJSON } from "@/lib/backend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return proxyGet("/api/profile");
}

export async function PUT(req) {
  const body = await req.json().catch(() => ({}));
  return proxyJSON("PUT", "/api/profile", body);
}
