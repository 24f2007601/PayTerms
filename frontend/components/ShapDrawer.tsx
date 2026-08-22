"use client";

import React from "react";
import { X, HelpCircle, ShieldAlert, Sparkles, TrendingUp, TrendingDown } from "lucide-react";
import { InvoiceItem } from "@/types";

interface ShapDrawerProps {
  invoice: InvoiceItem | null;
  onClose: () => void;
}

export const ShapDrawer: React.FC<ShapDrawerProps> = ({ invoice, onClose }) => {
  if (!invoice) return null;

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#0D1831] border border-slate-700/80 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-start justify-between bg-gradient-to-r from-blue-950/30 to-indigo-950/20">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <Sparkles className="w-4 h-4" />
              </span>
              <h3 className="text-lg font-bold text-white font-heading">
                AI Risk Explanation (SHAP Attribution)
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Why <span className="text-slate-200 font-semibold">{invoice.buyerName}</span> ({invoice.invoiceNumber}) was scored at{" "}
              <span className="text-rose-400 font-bold">{invoice.riskScore.toFixed(0)}% risk</span>
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Key Stats Bar */}
          <div className="grid grid-cols-3 gap-3 p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
            <div>
              <div className="text-[11px] text-slate-400 uppercase font-medium">Invoice Amount</div>
              <div className="text-sm font-bold text-slate-200 font-heading mt-0.5">
                {formatINR(invoice.amount)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase font-medium">Expected Delay</div>
              <div className="text-sm font-bold text-amber-400 font-heading mt-0.5">
                +{invoice.expectedDaysLate} Days
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400 uppercase font-medium">Recoverable Priority</div>
              <div className="text-sm font-bold text-blue-400 font-heading mt-0.5">
                ₹{(invoice.priorityScore / 1000).toFixed(1)}k
              </div>
            </div>
          </div>

          {/* Feature Factor Cards */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Contributing Risk Factors
            </h4>

            {invoice.reasons.map((r, i) => (
              <div
                key={i}
                className={`p-4 rounded-xl border transition-all ${
                  r.isRiskIncreasing
                    ? "bg-rose-950/20 border-rose-900/40 text-rose-200"
                    : "bg-emerald-950/20 border-emerald-900/40 text-emerald-200"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {r.isRiskIncreasing ? (
                      <TrendingUp className="w-4 h-4 text-rose-400" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-emerald-400" />
                    )}
                    <span className="text-xs font-bold font-heading">
                      {r.featureLabel}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                      r.isRiskIncreasing
                        ? "bg-rose-500/20 text-rose-300"
                        : "bg-emerald-500/20 text-emerald-300"
                    }`}
                  >
                    {r.impactScore > 0 ? `+${r.impactScore}` : r.impactScore} pts
                  </span>
                </div>

                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  {r.explanation}
                </p>
              </div>
            ))}
          </div>

          {/* Action Callout */}
          <div className="p-4 rounded-xl bg-blue-950/30 border border-blue-800/40 text-blue-200">
            <div className="text-xs font-bold uppercase tracking-wider text-blue-300">
              Recommended Collection Strategy
            </div>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              {invoice.actionDetails}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/40 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            Close Breakdown
          </button>
        </div>
      </div>
    </div>
  );
};
