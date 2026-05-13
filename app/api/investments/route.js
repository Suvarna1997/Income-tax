import { proxyGet, proxyJSON } from "@/lib/backend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return proxyGet("/api/investments");
}

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  return proxyJSON("POST", "/api/investments", body);
}
