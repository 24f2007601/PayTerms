import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PayTerms — AI Delayed Payment Recovery for SMEs | Razorpay",
  description: "AI-Powered Accounts Receivable Risk Scoring, Explainability, and Prioritized Collection for B2B Merchants.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#070D1E] text-slate-100 antialiased min-h-screen selection:bg-blue-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
