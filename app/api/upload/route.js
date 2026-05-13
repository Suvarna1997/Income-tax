import { proxyJSON, proxyForm } from "@/lib/backend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const body = await req.json().catch(() => ({}));
    return proxyJSON("POST", "/api/upload", body);
  }
  if (contentType.includes("multipart/form-data")) {
    const formData = await req.formData();
    return proxyForm("/api/upload", formData);
  }
  return proxyJSON("POST", "/api/upload", {});
}
