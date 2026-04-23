import "./globals.css";

export const metadata = {
  title: "TaxWise — Indian Income Tax Simplified",
  description: "Upload your salary slip and get instant tax insights, regime comparison, PF info, and investment tips.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
