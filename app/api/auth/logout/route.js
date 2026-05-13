import { proxyJSON } from "@/lib/backend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  return proxyJSON("POST", "/api/auth/logout");
}
