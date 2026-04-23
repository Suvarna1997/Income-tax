"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function UploadPage() {
  const router = useRouter();
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pasteText, setPasteText] = useState("");
  const [result, setResult] = useState(null);

  async function handleFile(file) {
    setLoading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Upload failed");
      setResult(data);
      await persist(data.extracted);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handlePaste() {
    if (!pasteText.trim()) {
      setError("Paste your salary slip text first");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: pasteText }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Parse failed");
      setResult(data);
      await persist(data.extracted);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function persist(extracted) {
    await fetch("/api/profile", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ salary: extracted || {} }),
    });
  }

  function proceed() {
    router.push("/tax-calculator");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">Upload salary slip</h1>
        <p className="section-sub">PDF or text. We’ll extract your salary components automatically.</p>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
        onClick={() => inputRef.current?.click()}
        className={`card cursor-pointer text-center border-dashed border-2 ${
          dragOver ? "border-brand-500 bg-brand-50" : "border-slate-300"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.txt,text/plain,application/pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
        />
        <div className="py-12">
          <div className="text-4xl mb-3">📄</div>
          <p className="font-medium text-slate-800">
            {loading ? "Parsing slip..." : "Drop salary slip here or click to upload"}
          </p>
          <p className="text-sm text-slate-500 mt-1">Supports PDF and text files up to 10 MB</p>
        </div>
      </div>

      <div className="card">
        <label className="label">Or paste salary slip text</label>
        <textarea
          className="input min-h-[160px] font-mono text-sm"
          placeholder={`Example:\nBasic Salary        50,000.00\nHRA                 20,000.00\nSpecial Allowance   15,000.00\nProvident Fund      6,000.00\nProfessional Tax    200.00`}
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
        />
        <div className="mt-3 flex gap-2">
          <button className="btn btn-primary" onClick={handlePaste} disabled={loading}>
            {loading ? "Parsing..." : "Extract fields"}
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => router.push("/tax-calculator")}
          >
            Skip — enter manually
          </button>
        </div>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {result ? (
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Extracted values</h3>
            <span className="pill bg-slate-100 text-slate-600">
              {result.frequency === "monthly" ? "Monthly slip · annualized ×12" : result.frequency === "annual" ? "Annual" : "Auto-detected"}
            </span>
          </div>
          {Object.keys(result.extracted || {}).length === 0 ? (
            <p className="text-sm text-slate-600">
              We couldn’t detect salary fields. You can enter them manually on the next step.
            </p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {Object.entries(result.extracted).map(([k, v]) => (
                <div key={k} className="rounded-lg border border-slate-200 p-3">
                  <p className="text-xs text-slate-500 uppercase tracking-wide">{k.replace(/_/g, " ")}</p>
                  <p className="font-semibold mt-0.5">₹{Number(v).toLocaleString("en-IN")}</p>
                </div>
              ))}
            </div>
          )}
          {result.missing?.length ? (
            <p className="text-xs text-slate-500 mt-3">
              Missing: {result.missing.join(", ")} — add these on the calculator page.
            </p>
          ) : null}
          <div className="mt-4">
            <button className="btn btn-primary" onClick={proceed}>Continue to calculator →</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
