"use client";

import React, { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { MetricCards } from "@/components/MetricCards";
import { PriorityActionTable } from "@/components/PriorityActionTable";
import { ShapDrawer } from "@/components/ShapDrawer";
import { WhatsAppModal } from "@/components/WhatsAppModal";
import { CapitalCard } from "@/components/CapitalCard";
import { SummaryMetrics, InvoiceItem, CapitalHealth } from "@/types";

export default function Home() {
  const [metrics, setMetrics] = useState<SummaryMetrics | null>(null);
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [capital, setCapital] = useState<CapitalHealth | null>(null);
  const [riskFilter, setRiskFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [isRescoring, setIsRescoring] = useState(false);
  const [selectedShapInvoice, setSelectedShapInvoice] = useState<InvoiceItem | null>(null);
  const [selectedWhatsAppInvoice, setSelectedWhatsAppInvoice] = useState<InvoiceItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const fetchData = async () => {
    try {
      // 1. Summary Metrics
      const resSummary = await fetch("http://127.0.0.1:8000/api/v1/summary");
      if (resSummary.ok) {
        const dataSummary = await resSummary.json();
        setMetrics(dataSummary);
      }

      // 2. Invoices Queue
      const resInvoices = await fetch(
        `http://127.0.0.1:8000/api/v1/invoices?risk_level=${riskFilter}&search=${encodeURIComponent(searchQuery)}`
      );
      if (resInvoices.ok) {
        const dataInvoices = await resInvoices.json();
        setInvoices(dataInvoices);
      }

      // 3. Capital Health
      const resCapital = await fetch("http://127.0.0.1:8000/api/v1/capital/health");
      if (resCapital.ok) {
        const dataCapital = await resCapital.json();
        setCapital(dataCapital);
      }
    } catch (err) {
      console.error("Failed to connect to PayTerms backend:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [riskFilter, searchQuery]);

  const handleRescore = async () => {
    setIsRescoring(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/v1/rescore", { method: "POST" });
      if (res.ok) {
        await fetchData();
        showToast("ML scoring engine recalculated all invoices!");
      }
    } catch (err) {
      console.error("Rescore failed:", err);
    } finally {
      setIsRescoring(false);
    }
  };

  const handleResolveInvoice = async (invId: string) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/v1/invoices/${invId}/resolve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resolutionType: "PAID_IN_FULL", notes: "Settled via Merchant Portal" }),
      });
      if (res.ok) {
        showToast(`Invoice ${invId} marked as resolved!`);
        fetchData();
      }
    } catch (err) {
      console.error("Resolve failed:", err);
    }
  };

  return (
    <div className="min-h-screen bg-[#070D1E] flex flex-col selection:bg-blue-600 selection:text-white">
      <Navbar onRescore={handleRescore} isRescoring={isRescoring} />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold shadow-2xl animate-in slide-in-from-bottom-5">
          {toastMessage}
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Page Intro Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-heading">
              Accounts Receivable & Recovery Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              AI-driven cash-flow protection and early delayed payment recovery for Indian SME sellers.
            </p>
          </div>
        </div>

        {/* Financial KPI Summary Cards */}
        <MetricCards metrics={metrics} />

        {/* RazorpayX Capital Underwriting Banner */}
        <CapitalCard capital={capital} />

        {/* AI Priority Collection Queue */}
        <PriorityActionTable
          invoices={invoices}
          riskFilter={riskFilter}
          onFilterChange={setRiskFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenShap={(inv) => setSelectedShapInvoice(inv)}
          onOpenWhatsApp={(inv) => setSelectedWhatsAppInvoice(inv)}
          onResolveInvoice={handleResolveInvoice}
        />
      </main>

      {/* Slide-out SHAP Explanation Drawer */}
      <ShapDrawer
        invoice={selectedShapInvoice}
        onClose={() => setSelectedShapInvoice(null)}
      />

      {/* WhatsApp Nudge Composer Modal */}
      <WhatsAppModal
        invoice={selectedWhatsAppInvoice}
        onClose={() => setSelectedWhatsAppInvoice(null)}
      />
    </div>
  );
}
