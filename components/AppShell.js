"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

// Bottom nav for mobile — 5 most common actions
const BOTTOM_NAV = [
  { href: "/dashboard",      label: "Home",      icon: "🏠" },
  { href: "/upload",         label: "Upload",    icon: "📄" },
  { href: "/tax-calculator", label: "Calculate", icon: "⚖️" },
  { href: "/investments",    label: "Invest",    icon: "💡" },
  { href: "/learn",          label: "Guide",     icon: "📖" },
];

export default function AppShell({ user, children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const path = usePathname();

  return (
    <div className="min-h-screen flex bg-slate-100">
      <Sidebar mobileOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar user={user} onMobileMenuClick={() => setMobileMenuOpen(true)} />

        <main className="flex-1 px-4 md:px-6 py-6 md:py-8 max-w-6xl w-full mx-auto">
          {children}
        </main>

        {/* Mobile bottom nav bar */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-30 safe-area-bottom">
          <div className="grid grid-cols-5">
            {BOTTOM_NAV.map((item) => {
              const active = path === item.href || path?.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition ${
                    active ? "text-brand-600" : "text-slate-500"
                  }`}
                >
                  <span className="text-xl leading-none">{item.icon}</span>
                  <span>{item.label}</span>
                  {active && <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-brand-500 rounded-full" />}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
