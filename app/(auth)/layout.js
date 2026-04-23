import Link from "next/link";

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex">
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-brand-600 to-brand-700 text-white p-12 flex-col justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-white text-brand-700 flex items-center justify-center font-bold">₹</div>
          <span className="font-semibold text-lg">TaxWise</span>
        </Link>
        <div>
          <h2 className="text-3xl font-bold leading-snug">Indian income tax, decoded.</h2>
          <p className="mt-3 text-brand-100">
            Upload a salary slip. See Old vs New regime, PF insights, and personalized investment moves — all in one dashboard.
          </p>
        </div>
        <p className="text-xs text-brand-100">© {new Date().getFullYear()} TaxWise. FY 2024-25.</p>
      </div>
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
