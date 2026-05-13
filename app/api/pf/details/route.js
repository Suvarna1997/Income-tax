import { proxyGet } from "@/lib/backend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req) {
  const { search } = new URL(req.url);
  return proxyGet(`/api/pf/details${search}`);
}
