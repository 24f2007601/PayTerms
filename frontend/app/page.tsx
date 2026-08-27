"use client";

import React, { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { MetricCards } from "@/components/MetricCards";
import { PriorityActionTable } from "@/components/PriorityActionTable";
import { ShapDrawer } from "@/components/ShapDrawer";
import { WhatsAppModal } from "@/components/WhatsAppModal";
import { CapitalCard } from "@/components/CapitalCard";
import { SummaryMetrics, InvoiceItem, CapitalHealth } from "@/types";
import { CheckCircle2, AlertTriangle } from "lucide-react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

export default function Home() {
  const [metrics, setMetrics] = useState<SummaryMetrics | null>(null);
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [capital, setCapital] = useState<CapitalHealth | null>(null);
  const [riskFilter, setRiskFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [isRescoring, setIsRescoring] = useState(false);
  const [selectedShapInvoice, setSelectedShapInvoice] = useState<InvoiceItem | null>(null);
  const [selectedWhatsAppInvoice, setSelectedWhatsAppInvoice] = useState<InvoiceItem | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string; isError?: boolean } | null>(null);

  const showToast = (text: string, isError = false) => {
    setToastMessage({ text, isError });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchData = async () => {
    try {
      // 1. Summary Metrics
      const resSummary = await fetch(`${API_BASE_URL}/api/v1/summary`);
      if (resSummary.ok) {
        const dataSummary = await resSummary.json();
        setMetrics(dataSummary);
      }

      // 2. Invoices Queue
      const resInvoices = await fetch(
        `${API_BASE_URL}/api/v1/invoices?risk_level=${riskFilter}&search=${encodeURIComponent(searchQuery)}`
      );
      if (resInvoices.ok) {
        const dataInvoices = await resInvoices.json();
        setInvoices(dataInvoices);
      }

      // 3. Capital Health
      const resCapital = await fetch(`${API_BASE_URL}/api/v1/capital/health`);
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
      const res = await fetch(`${API_BASE_URL}/api/v1/rescore`, { method: "POST" });
      if (res.ok) {
        await fetchData();
        showToast("⚡ ML SCORING ENGINE RECALCULATED ALL INVOICES!");
      } else {
        showToast("Failed to rescore invoices. Please try again.", true);
      }
    } catch (err) {
      console.error("Rescore failed:", err);
      showToast("Network error: Could not reach backend server.", true);
    } finally {
      setIsRescoring(false);
    }
  };

  const handleResolveInvoice = async (invId: string) => {
    // 1. Optimistically update local UI state immediately
    const targetInv = invoices.find((i) => i.id === invId);
    setInvoices((prev) => prev.filter((i) => i.id !== invId));
    
    // Show instant success feedback
    showToast(`✅ INVOICE ${targetInv?.invoiceNumber || invId} MARKED AS PAID & SETTLED!`);

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/invoices/${invId}/resolve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resolutionType: "PAID_IN_FULL", notes: "Settled via Merchant Portal" }),
      });

      if (res.ok) {
        // Refetch fresh summary metrics and retrained model scores
        fetchData();
      } else {
        // If API fails, rollback state
        if (targetInv) {
          setInvoices((prev) => [targetInv, ...prev]);
        }
        showToast(`⚠️ Could not settle invoice ${invId} on server.`, true);
      }
    } catch (err) {
      console.error("Resolve failed:", err);
      // Rollback on network error
      if (targetInv) {
        setInvoices((prev) => [targetInv, ...prev]);
      }
      showToast("⚠️ Network error while marking invoice paid.", true);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F4F5] text-[#09090B] flex flex-col selection:bg-[#FFE600] selection:text-[#09090B]">
      <Navbar onRescore={handleRescore} isRescoring={isRescoring} />

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 font-mono font-bold text-xs border-2 border-[#09090B] shadow-[6px_6px_0px_0px_#09090B] flex items-center gap-2.5 animate-in slide-in-from-bottom-2 duration-150 ${
            toastMessage.isError
              ? "bg-[#FFE4E6] text-[#9F1239]"
              : "bg-[#FFE600] text-[#09090B]"
          }`}
        >
          {toastMessage.isError ? (
            <AlertTriangle className="w-4 h-4 text-[#9F1239] shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#09090B] shrink-0" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-[#09090B] tracking-tight font-heading uppercase">
              ACCOUNTS RECEIVABLE RECOVERY HUB
            </h1>
            <p className="text-xs font-mono font-semibold text-zinc-600 mt-1">
              AI-POWERED CASH FLOW PROTECTION & DELAYED PAYMENT RECOVERY FOR SME SELLERS
            </p>
          </div>
        </div>

        {/* Financial KPI Summary Cards */}
        <MetricCards metrics={metrics} />

        {/* RazorpayX Capital Banner */}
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
