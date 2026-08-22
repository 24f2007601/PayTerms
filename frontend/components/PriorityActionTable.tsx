"use client";

import React from "react";
import { 
  AlertCircle, 
  HelpCircle, 
  MessageSquare, 
  CheckCircle2, 
  PhoneCall, 
  Search, 
  SlidersHorizontal,
  ChevronRight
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
  onResolveInvoice: (invId: string) => void;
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
  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getRiskBadge = (score: number) => {
    if (score >= 70) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold badge-high">
          {score.toFixed(0)}% High Risk
        </span>
      );
    }
    if (score >= 40) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold badge-med">
          {score.toFixed(0)}% Medium
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold badge-low">
        {score.toFixed(0)}% Low Risk
      </span>
    );
  };

  return (
    <div className="glass-panel rounded-2xl border border-slate-800/80 overflow-hidden shadow-2xl">
      {/* Header & Controls */}
      <div className="p-5 border-b border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight font-heading">
            AI-Prioritized Recovery Queue
          </h2>
          <p className="text-xs text-slate-400">
            Ranked by <span className="text-blue-400 font-medium">Risk-Adjusted Recoverable Value</span> (not just raw invoice size)
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Risk Tabs */}
          <div className="flex items-center bg-slate-900/80 p-1 rounded-xl border border-slate-800 text-xs">
            {["ALL", "HIGH", "MEDIUM", "LOW"].map((tab) => (
              <button
                key={tab}
                onClick={() => onFilterChange(tab)}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  riskFilter === tab
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {tab === "ALL" ? "All Queue" : `${tab.charAt(0) + tab.slice(1).toLowerCase()} Risk`}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search buyer or invoice..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors w-48 sm:w-56"
            />
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900/40 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
            <tr>
              <th className="py-3 px-4">Priority Rank</th>
              <th className="py-3 px-4">Buyer & Invoice</th>
              <th className="py-3 px-4">Amount</th>
              <th className="py-3 px-4">Payment Risk</th>
              <th className="py-3 px-4">Top AI Reason</th>
              <th className="py-3 px-4">Suggested Action</th>
              <th className="py-3 px-4 text-right">Quick Nudge</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-500 text-sm">
                  No open invoices match your current filter.
                </td>
              </tr>
            ) : (
              invoices.map((inv, idx) => (
                <tr
                  key={inv.id}
                  className="hover:bg-slate-800/30 transition-colors group"
                >
                  {/* Rank */}
                  <td className="py-3.5 px-4 font-mono font-bold text-blue-400">
                    #{idx + 1}
                  </td>

                  {/* Buyer */}
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-200 text-sm">
                      {inv.buyerName}
                    </div>
                    <div className="text-slate-500 font-mono text-[11px]">
                      {inv.invoiceNumber} • {inv.termDays}d terms
                    </div>
                  </td>

                  {/* Amount */}
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-100 text-sm">
                      {formatINR(inv.amount)}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {inv.daysOverdue > 0 ? (
                        <span className="text-rose-400 font-medium">
                          {inv.daysOverdue} days overdue
                        </span>
                      ) : (
                        <span>Due in {Math.abs(inv.daysOverdue)}d</span>
                      )}
                    </div>
                  </td>

                  {/* Risk Badge */}
                  <td className="py-3.5 px-4">
                    <div>{getRiskBadge(inv.riskScore)}</div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      Exp. delay: +{inv.expectedDaysLate}d
                    </div>
                  </td>

                  {/* SHAP Reason button */}
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => onOpenShap(inv)}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/60 hover:bg-blue-600/20 text-slate-300 hover:text-blue-300 border border-slate-700/60 hover:border-blue-500/40 transition-all text-[11px] text-left max-w-xs"
                    >
                      <HelpCircle className="w-3 h-3 text-blue-400 shrink-0" />
                      <span className="truncate">
                        {inv.reasons[0]?.explanation || "View SHAP factors"}
                      </span>
                    </button>
                  </td>

                  {/* Suggested Action */}
                  <td className="py-3.5 px-4">
                    <span className="text-slate-300 font-medium block">
                      {inv.recommendedAction}
                    </span>
                    <span className="text-[11px] text-slate-500 line-clamp-1">
                      {inv.actionDetails}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onOpenWhatsApp(inv)}
                        title="Send WhatsApp Nudge"
                        className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 transition-all"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onResolveInvoice(inv.id)}
                        title="Mark as Paid / Resolved"
                        className="p-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 transition-all"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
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
