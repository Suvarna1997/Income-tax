import { proxyJSON } from "@/lib/backend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  return proxyJSON("POST", "/api/tax/calculate", body);
}
