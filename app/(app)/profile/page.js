"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [pan, setPan] = useState("");
  const [phone, setPhone] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me").then((r) => r.json()),
      fetch("/api/profile").then((r) => r.json()),
    ]).then(([u, p]) => {
      setUser(u.user);
      setProfile(p.profile || {});
      setPan(p.profile?.pan || "");
      setPhone(p.profile?.phone || "");
    });
  }, []);

  async function save() {
    await fetch("/api/profile", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ pan, phone }),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  if (!user) return <div className="text-slate-500">Loading...</div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="section-title">Profile</h1>
        <p className="section-sub">Manage your account and personal tax information.</p>
      </div>

      <section className="card">
        <h3 className="font-semibold">Account</h3>
        <dl className="mt-4 space-y-3 text-sm">
          <Row label="Name" value={user.name} />
          <Row label="Email" value={user.email} />
        </dl>
      </section>

      <section className="card">
        <h3 className="font-semibold">Personal details</h3>
        <div className="mt-4 grid md:grid-cols-2 gap-4">
          <div>
            <label className="label">PAN</label>
            <input className="input" value={pan} onChange={(e) => setPan(e.target.value.toUpperCase())} placeholder="ABCDE1234F" maxLength={10} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" />
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button className="btn btn-primary" onClick={save}>Save</button>
          {saved ? <span className="text-sm text-green-700">Saved ✓</span> : null}
        </div>
      </section>

      <section className="card">
        <h3 className="font-semibold">Saved calculation</h3>
        {profile?.last_result ? (
          <p className="text-sm text-slate-600 mt-2">
            Last tax calculation saved on {profile.updated_at?.slice(0, 10) || "—"} — gross {formatInr(profile.last_result.summary.gross_income)}.
          </p>
        ) : (
          <p className="text-sm text-slate-500 mt-2">No calculation saved yet.</p>
        )}
      </section>

      <section className="card">
        <h3 className="font-semibold text-red-700">Sign out</h3>
        <p className="text-sm text-slate-600 mt-1">End your session on this device.</p>
        <button className="btn btn-danger mt-4" onClick={logout}>Sign out</button>
      </section>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between border-b border-slate-100 pb-2">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-slate-800">{value ?? "—"}</span>
    </div>
  );
}

function formatInr(n) {
  return "₹" + Math.round(n || 0).toLocaleString("en-IN");
}
