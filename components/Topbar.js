"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Topbar({ user }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const initial = (user?.name || user?.email || "?").charAt(0).toUpperCase();

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="px-6 py-3 flex items-center justify-between">
        <div className="text-sm text-slate-500">Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""} 👋</div>
        <div className="relative">
          <button
            className="flex items-center gap-2 rounded-full hover:bg-slate-100 px-2 py-1"
            onClick={() => setOpen((v) => !v)}
          >
            <div className="w-8 h-8 rounded-full bg-brand-600 text-white flex items-center justify-center text-sm font-bold">
              {initial}
            </div>
            <span className="hidden sm:block text-sm font-medium text-slate-700">{user?.name || user?.email}</span>
            <svg className="w-4 h-4 text-slate-500" viewBox="0 0 20 20" fill="currentColor">
              <path d="M5.25 7.5l4.75 4.75L14.75 7.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          </button>
          {open ? (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-lg py-1">
              <div className="px-3 py-2 border-b border-slate-100">
                <p className="text-sm font-medium text-slate-900">{user?.name}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
              <button
                className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50"
                onClick={() => {
                  setOpen(false);
                  router.push("/profile");
                }}
              >
                Profile
              </button>
              <button className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50" onClick={logout}>
                Sign out
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
