import { proxyGet } from "@/lib/backend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const fy = searchParams.get("fy") || "";
  return proxyGet(`/api/tax/rules${fy ? `?fy=${fy}` : ""}`);
}
