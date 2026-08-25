import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PayTerms — Minimalist AI AR Recovery for SMEs",
  description: "Accounts Receivable Risk Scoring, Explainable AI Attributions, and Priority Chasing Queue.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#F4F4F5] text-[#09090B] antialiased min-h-screen selection:bg-[#FFE600] selection:text-[#09090B]">
        {children}
      </body>
    </html>
  );
}
