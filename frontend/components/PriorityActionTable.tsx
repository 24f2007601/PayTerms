"use client";

import React, { useState } from "react";
import { 
  HelpCircle, 
  MessageSquare, 
  CheckSquare, 
  Search,
  Check,
  Loader2
} from "lucide-react";
import { InvoiceItem } from "@/types";

interface PriorityActionTableProps {
  invoices: InvoiceItem[];
  riskFilter: string;
  onFilterChange: (filter: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenShap: (inv: InvoiceItem) => void;
  onOpenWhatsApp: (inv: InvoiceItem) => void;
  onResolveInvoice: (invId: string) => Promise<void> | void;
}

export const PriorityActionTable: React.FC<PriorityActionTableProps> = ({
  invoices,
  riskFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  onOpenShap,
  onOpenWhatsApp,
  onResolveInvoice,
}) => {
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const handleResolveClick = async (invId: string) => {
    setResolvingId(invId);
    try {
      await onResolveInvoice(invId);
    } finally {
      setResolvingId(null);
    }
  };

  const getRiskBadge = (score: number) => {
    if (score >= 70) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 text-xs badge-brutal-high">
          {score.toFixed(0)}% HIGH RISK
        </span>
      );
    }
    if (score >= 40) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 text-xs badge-brutal-med">
          {score.toFixed(0)}% MEDIUM
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 text-xs badge-brutal-low">
        {score.toFixed(0)}% LOW RISK
      </span>
    );
  };

  return (
    <div className="brutal-card bg-white">
      {/* Header & Controls */}
      <div className="p-5 border-b-2 border-[#09090B] bg-[#F4F4F5] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-[#09090B] tracking-tight font-heading uppercase">
            AI PRIORITY RECOVERY QUEUE
          </h2>
          <p className="text-xs font-mono text-zinc-600">
            RANKED BY <strong className="text-[#09090B] underline">RISK-ADJUSTED RECOVERABLE VALUE</strong>
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Risk Filter Tabs */}
          <div className="flex items-center bg-white border-2 border-[#09090B] p-1 font-mono text-xs font-bold">
            {["ALL", "HIGH", "MEDIUM", "LOW"].map((tab) => (
              <button
                key={tab}
                onClick={() => onFilterChange(tab)}
                className={`px-3 py-1 uppercase transition-all ${
                  riskFilter === tab
                    ? "bg-[#09090B] text-white"
                    : "text-zinc-700 hover:bg-zinc-200"
                }`}
              >
                {tab === "ALL" ? "ALL QUEUE" : `${tab}`}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" />
            <input
              type="text"
              placeholder="SEARCH BUYER OR INVOICE..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9 pr-3 py-1.5 border-2 border-[#09090B] text-xs font-mono font-semibold text-[#09090B] placeholder-zinc-400 focus:outline-none focus:bg-[#FFF066] transition-colors w-52 sm:w-60 uppercase"
            />
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-[#09090B] text-white uppercase font-bold tracking-wider border-b-2 border-[#09090B]">
            <tr>
              <th className="py-3 px-4">RANK</th>
              <th className="py-3 px-4">BUYER & INVOICE</th>
              <th className="py-3 px-4">AMOUNT</th>
              <th className="py-3 px-4">RISK SCORE</th>
              <th className="py-3 px-4">TOP SHAP REASON</th>
              <th className="py-3 px-4">SUGGESTED ACTION</th>
              <th className="py-3 px-4 text-right">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-[#09090B]">
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-zinc-500 font-bold uppercase">
                  NO OPEN INVOICES MATCH CURRENT FILTER.
                </td>
              </tr>
            ) : (
              invoices.map((inv, idx) => (
                <tr
                  key={inv.id}
                  className="hover:bg-[#FEF9C3] transition-colors"
                >
                  {/* Rank */}
                  <td className="py-3.5 px-4 font-black text-sm text-[#09090B]">
                    #{idx + 1}
                  </td>

                  {/* Buyer */}
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-[#09090B] text-sm font-sans">
                      {inv.buyerName}
                    </div>
                    <div className="text-zinc-600 text-[11px] font-mono">
                      {inv.invoiceNumber} • {inv.termDays}D TERMS
                    </div>
                  </td>

                  {/* Amount */}
                  <td className="py-3.5 px-4">
                    <div className="font-black text-[#09090B] text-sm">
                      {formatINR(inv.amount)}
                    </div>
                    <div className="text-[11px]">
                      {inv.daysOverdue > 0 ? (
                        <span className="text-rose-700 font-bold bg-rose-100 px-1 border border-rose-900">
                          {inv.daysOverdue} DAYS OVERDUE
                        </span>
                      ) : (
                        <span className="text-zinc-600 font-semibold">DUE IN {Math.abs(inv.daysOverdue)}D</span>
                      )}
                    </div>
                  </td>

                  {/* Risk Badge */}
                  <td className="py-3.5 px-4">
                    <div>{getRiskBadge(inv.riskScore)}</div>
                    <div className="text-[11px] text-zinc-600 font-semibold mt-1">
                      EXP. DELAY: +{inv.expectedDaysLate}D
                    </div>
                  </td>

                  {/* SHAP Reason */}
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => onOpenShap(inv)}
                      className="flex items-center gap-1.5 px-2 py-1 bg-[#F4F4F5] border border-[#09090B] hover:bg-[#FFE600] transition-colors text-[11px] font-bold text-[#09090B] text-left max-w-xs"
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-[#09090B] shrink-0" />
                      <span className="truncate">
                        {inv.reasons[0]?.explanation || "VIEW FACTORS"}
                      </span>
                    </button>
                  </td>

                  {/* Suggested Action */}
                  <td className="py-3.5 px-4">
                    <span className="text-[#09090B] font-bold block uppercase text-[11px]">
                      {inv.recommendedAction}
                    </span>
                    <span className="text-[11px] text-zinc-600 line-clamp-1 font-sans">
                      {inv.actionDetails}
                    </span>
                  </td>

                  {/* Quick Action Buttons */}
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onOpenWhatsApp(inv)}
                        title="SEND WHATSAPP NUDGE"
                        className="flaticon-box bg-[#D1FAE5] hover:bg-[#34D399] transition-colors cursor-pointer"
                      >
                        <MessageSquare className="w-4 h-4 text-[#09090B]" />
                      </button>
                      <button
                        onClick={() => handleResolveClick(inv.id)}
                        disabled={resolvingId === inv.id}
                        title="MARK AS PAID / SETTLED"
                        className={`flaticon-box transition-all cursor-pointer ${
                          resolvingId === inv.id
                            ? "bg-zinc-200 cursor-wait"
                            : "bg-[#FFE600] hover:bg-[#FFF066] active:scale-95"
                        }`}
                      >
                        {resolvingId === inv.id ? (
                          <Loader2 className="w-4 h-4 text-[#09090B] animate-spin" />
                        ) : (
                          <CheckSquare className="w-4 h-4 text-[#09090B]" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
