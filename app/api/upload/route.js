import { NextResponse } from "next/server";
import { parseSalarySlipText, parsePdfBuffer } from "@/lib/salaryParser";

export const runtime = "nodejs";

export async function POST(req) {
  try {
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const body = await req.json();
      const text = body?.text || "";
      const result = parseSalarySlipText(text);
      return NextResponse.json({ ok: true, ...result });
    }

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file");
      if (!file || typeof file === "string") {
        return NextResponse.json({ ok: false, error: "No file uploaded" }, { status: 400 });
      }
      const arrayBuf = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuf);
      const name = file.name || "";
      const mime = file.type || "";

      if (mime === "application/pdf" || name.toLowerCase().endsWith(".pdf")) {
        const result = await parsePdfBuffer(buffer);
        return NextResponse.json({ ok: true, source: "pdf", ...result });
      }
      if (mime.startsWith("text/") || name.toLowerCase().endsWith(".txt")) {
        const text = buffer.toString("utf8");
        const result = parseSalarySlipText(text);
        return NextResponse.json({ ok: true, source: "text", ...result });
      }
      return NextResponse.json(
        {
          ok: false,
          error: "Unsupported file type. Upload a PDF or text salary slip, or paste text manually.",
        },
        { status: 415 },
      );
    }

    return NextResponse.json({ ok: false, error: "Unsupported content type" }, { status: 415 });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err?.message || "Parse failed" }, { status: 500 });
  }
}
