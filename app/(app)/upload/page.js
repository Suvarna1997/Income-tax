"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

const FIELD_LABELS = {
  basic: "Basic salary",
  hra: "HRA",
  allowances: "Allowances",
  bonuses: "Bonus / variable pay",
  pf: "PF (employee)",
  professional_tax: "Professional tax",
  gross: "Gross salary",
  net: "Net / take-home",
  tds: "TDS deducted",
  ctc: "CTC",
};

// Only these fields go to the tax calculator
const CALC_FIELDS = ["basic", "hra", "allowances", "bonuses", "pf", "professional_tax"];

export default function UploadPage() {
  const router = useRouter();
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [pasteText, setPasteText] = useState("");
  const [result, setResult] = useState(null);
  const [editedValues, setEditedValues] = useState({});

  async function handleFile(file) {
    setLoading(true);
    setError("");
    setResult(null);
    setEditedValues({});
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Upload failed");
      setResult(data);
      setEditedValues({ ...data.extracted });
      // Backend upload route already saves to profile — no extra persist needed here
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
    setResult(null);
    setEditedValues({});
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: pasteText }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Parse failed");
      setResult(data);
      setEditedValues({ ...data.extracted });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function saveAndContinue() {
    // Save edited values to profile then navigate with from=upload flag
    setSaving(true);
    try {
      await fetch("/api/profile", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ salary: editedValues }),
      });
      router.push("/tax-calculator?from=upload");
    } catch {
      // Navigate anyway — backend already saved on upload
      router.push("/tax-calculator?from=upload");
    } finally {
      setSaving(false);
    }
  }

  function updateField(key, val) {
    const n = parseFloat(val);
    setEditedValues((prev) => ({ ...prev, [key]: Number.isFinite(n) ? Math.round(n) : 0 }));
  }

  const hasCalcFields = CALC_FIELDS.some((k) => editedValues[k] != null && editedValues[k] > 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">Upload salary slip</h1>
        <p className="section-sub">Upload a PDF or paste text — we extract salary components automatically.</p>
      </div>

      <div className="card bg-blue-50 border-blue-200 text-sm text-blue-900 flex items-start gap-3">
        <span className="text-xl flex-shrink-0 mt-0.5">💡</span>
        <p>
          <strong>PDF not reading correctly?</strong> Copy text from your PDF viewer (Ctrl+A → Ctrl+C) and paste it in the text box below — works better for most payroll formats.
        </p>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
        onClick={() => !loading && inputRef.current?.click()}
        className={`card cursor-pointer text-center border-2 border-dashed transition select-none ${
          loading ? "opacity-60 cursor-not-allowed" :
          dragOver ? "border-brand-500 bg-brand-50" : "border-slate-300 hover:border-brand-300 hover:bg-slate-50"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.txt,text/plain,application/pdf"
          className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ""; }}
        />
        <div className="py-10">
          {loading ? (
            <>
              <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-3" />
              <p className="font-medium text-slate-700">Parsing salary slip…</p>
              <p className="text-xs text-slate-500 mt-1">This takes a few seconds</p>
            </>
          ) : (
            <>
              <div className="text-4xl mb-3">{dragOver ? "📂" : "📄"}</div>
              <p className="font-medium text-slate-800">Drop salary slip here or click to upload</p>
              <p className="text-sm text-slate-500 mt-1">PDF or text file · up to 10 MB</p>
            </>
          )}
        </div>
      </div>

      {/* Paste text */}
      <div className="card">
        <label className="label">Or paste salary slip text</label>
        <textarea
          className="input min-h-[140px] font-mono text-sm resize-y"
          placeholder={"Basic Salary        50,000.00\nHRA                 20,000.00\nSpecial Allowance   15,000.00\nProvident Fund       6,000.00\nProfessional Tax       200.00"}
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          disabled={loading}
        />
        <div className="mt-3 flex gap-2 flex-wrap">
          <button className="btn btn-primary" onClick={handlePaste} disabled={loading || !pasteText.trim()}>
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Parsing…
              </span>
            ) : "Extract fields"}
          </button>
          <button className="btn btn-secondary" onClick={() => router.push("/tax-calculator")} disabled={loading}>
            Skip — enter manually
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
          {(error.toLowerCase().includes("pdf") || error.toLowerCase().includes("parse")) && (
            <span> Try pasting the text from your PDF instead (use the text box above).</span>
          )}
        </div>
      )}

      {/* Extraction results */}
      {result && (
        <div className="card space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="font-semibold">Extracted values</h3>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="pill bg-slate-100 text-slate-600 text-xs">
                {result.frequency === "monthly"
                  ? "Monthly slip → ×12 = annual"
                  : result.frequency === "annual"
                  ? "Annual figures"
                  : "Frequency unknown — values used as-is"}
              </span>
              <span className={`pill text-xs ${
                result.confidence === "high" ? "bg-green-100 text-green-700" :
                result.confidence === "medium" ? "bg-yellow-100 text-yellow-700" :
                "bg-red-100 text-red-700"
              }`}>
                {result.confidence} confidence
              </span>
            </div>
          </div>

          {result.confidence === "low" && (!editedValues.basic || editedValues.basic <= 0) ? (
            <>
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <p className="font-medium text-amber-900">Couldn't read salary slip automatically</p>
                <p className="text-sm text-amber-800 mt-1">
                  Try copying all text from your PDF (Ctrl+A, then Ctrl+C) and pasting it in the text box above — works better for most payroll formats.
                </p>
              </div>
              <div className="flex gap-3">
                <button className="btn btn-secondary" onClick={() => { setResult(null); setEditedValues({}); }}>
                  Try again
                </button>
                <button className="btn btn-ghost text-sm" onClick={() => router.push("/tax-calculator")}>
                  Enter manually →
                </button>
              </div>
            </>
          ) : <>

          {result.parse_error && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
              {result.parse_error}
            </div>
          )}

          {Object.keys(editedValues).length === 0 ? (
            <div className="text-center py-6">
              <p className="text-slate-500 text-sm">No salary fields detected automatically.</p>
              <button className="btn btn-secondary mt-3 text-sm" onClick={() => router.push("/tax-calculator")}>
                Enter values manually →
              </button>
            </div>
          ) : (
            <>
              <p className="text-xs text-slate-500">
                Values below are editable — correct anything that looks wrong. All values are annual (₹).
              </p>

              {/* Calculator fields — highlighted */}
              {hasCalcFields && (
                <div>
                  <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-2">Used for tax calculation</p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {CALC_FIELDS.filter((k) => editedValues[k] != null).map((k) => (
                      <EditableField
                        key={k}
                        label={FIELD_LABELS[k] || k}
                        value={editedValues[k]}
                        onChange={(v) => updateField(k, v)}
                        highlight
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Other extracted fields — informational */}
              {Object.keys(editedValues).some((k) => !CALC_FIELDS.includes(k)) && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Other extracted info</p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {Object.entries(editedValues)
                      .filter(([k]) => !CALC_FIELDS.includes(k))
                      .map(([k, v]) => (
                        <EditableField
                          key={k}
                          label={FIELD_LABELS[k] || k.replace(/_/g, " ")}
                          value={v}
                          onChange={(val) => updateField(k, val)}
                        />
                      ))}
                  </div>
                </div>
              )}
            </>
          )}

          {result.missing?.some((m) => CALC_FIELDS.includes(m)) && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600">
              <strong>Not detected:</strong>{" "}
              {result.missing.filter((m) => CALC_FIELDS.includes(m)).map((m) => FIELD_LABELS[m] || m).join(", ")}.
              {" "}Add them on the calculator page.
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button
              className="btn btn-primary"
              onClick={saveAndContinue}
              disabled={saving}
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Saving…
                </span>
              ) : "Continue to calculator →"}
            </button>
            <button className="btn btn-ghost text-sm" onClick={() => { setResult(null); setEditedValues({}); }}>
              Try again
            </button>
          </div>
          </> }
        </div>
      )}
    </div>
  );
}

function EditableField({ label, value, onChange, highlight }) {
  return (
    <div className={`rounded-xl border p-3 ${highlight ? "border-brand-200 bg-brand-50/40" : "border-slate-200 bg-white"}`}>
      <p className={`text-[11px] font-medium uppercase tracking-wide mb-1 ${highlight ? "text-brand-700" : "text-slate-500"}`}>
        {label}
      </p>
      <div className="flex items-center gap-1">
        <span className="text-slate-400 text-sm">₹</span>
        <input
          type="number"
          className="w-full text-sm font-semibold bg-transparent border-0 outline-none p-0 min-w-0"
          value={value ?? ""}
          min="0"
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  );
}
