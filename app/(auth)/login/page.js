"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [loading, setLoading] = useState(false);

  function validateEmail(emailValue) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailValue) return "Email is required";
    if (!emailRegex.test(emailValue)) return "Please enter a valid email address";
    return "";
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    
    // Validate email before submission
    const emailValidationError = validateEmail(email);
    if (emailValidationError) {
      setEmailError(emailValidationError);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Login failed");
      const next = sp.get("next") || "/dashboard";
      router.push(next);
      router.refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <div>
        <label className="label">Email</label>
        <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div>
        <label className="label">Password</label>
        <input className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <button className="btn btn-primary w-full py-2.5" disabled={loading}>
        {loading ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Welcome back</h1>
      <p className="text-slate-500 mt-1">Sign in to continue to your dashboard.</p>

      <Suspense fallback={<div className="mt-6 text-slate-500">Loading…</div>}>
        <LoginForm />
      </Suspense>

      <p className="text-sm text-slate-600 mt-6 text-center">
        New here?{" "}
        <Link href="/register" className="text-brand-700 font-medium hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
