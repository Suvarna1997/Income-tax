"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "🏠" },
  { href: "/upload", label: "Upload slip", icon: "📄" },
  { href: "/tax-calculator", label: "Tax calculator", icon: "⚖️" },
  { href: "/pf", label: "Provident Fund", icon: "🏦" },
  { href: "/investments", label: "Investments", icon: "💡" },
  { href: "/profile", label: "Profile", icon: "👤" },
];

export default function Sidebar() {
  const path = usePathname();
  return (
    <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 h-screen sticky top-0">
      <div className="px-5 py-5 border-b border-slate-200">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold">₹</div>
          <div>
            <p className="font-semibold leading-tight">TaxWise</p>
            <p className="text-xs text-slate-500">FY 2024-25</p>
          </div>
        </Link>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map((item) => {
          const active = path === item.href || path?.startsWith(item.href + "/");
          return (
            <Link key={item.href} href={item.href} className={`sidebar-link ${active ? "active" : ""}`}>
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="px-3 py-4 border-t border-slate-200 text-xs text-slate-400">
        Demo app · Not professional tax advice
      </div>
    </aside>
  );
}
