"use client";

import React from "react";
import { X, AlertTriangle, TrendingUp, TrendingDown, Terminal } from "lucide-react";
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white border-4 border-[#09090B] shadow-[8px_8px_0px_0px_#09090B] w-full max-w-xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b-2 border-[#09090B] bg-[#FFE600] flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Terminal className="w-5 h-5 text-[#09090B]" />
              <h3 className="text-xl font-black text-[#09090B] font-heading uppercase tracking-tight">
                SHAP RISK FACTOR ATTRIBUTION
              </h3>
            </div>
            <p className="text-xs font-mono font-bold text-[#09090B] mt-1">
              BUYER: {invoice.buyerName.toUpperCase()} ({invoice.invoiceNumber}) — RISK SCORE: {invoice.riskScore.toFixed(0)}%
            </p>
          </div>

          <button
            onClick={onClose}
            className="flaticon-box bg-white hover:bg-zinc-200 transition-colors"
          >
            <X className="w-5 h-5 text-[#09090B]" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto font-mono">
          {/* Key Metrics Bar */}
          <div className="grid grid-cols-3 gap-3 p-3 bg-[#F4F4F5] border-2 border-[#09090B] text-center">
            <div>
              <div className="text-[10px] font-bold text-zinc-600 uppercase">AMOUNT</div>
              <div className="text-sm font-black text-[#09090B] mt-0.5">
                {formatINR(invoice.amount)}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold text-zinc-600 uppercase">EXP. DELAY</div>
              <div className="text-sm font-black text-rose-700 mt-0.5">
                +{invoice.expectedDaysLate} DAYS
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold text-zinc-600 uppercase">PRIORITY SCORE</div>
              <div className="text-sm font-black text-[#09090B] mt-0.5">
                ₹{(invoice.priorityScore / 1000).toFixed(1)}K
              </div>
            </div>
          </div>

          {/* Factor Cards */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#09090B]">
              TOP MODEL ATTRIBUTION FACTORS:
            </h4>

            {invoice.reasons.map((r, i) => (
              <div
                key={i}
                className={`p-3.5 border-2 border-[#09090B] ${
                  r.isRiskIncreasing ? "bg-[#FFE4E6]" : "bg-[#D1FAE5]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {r.isRiskIncreasing ? (
                      <TrendingUp className="w-4 h-4 text-rose-700" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-emerald-700" />
                    )}
                    <span className="text-xs font-black uppercase text-[#09090B]">
                      {r.featureLabel}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 border border-[#09090B] bg-white text-[#09090B]">
                    {r.impactScore > 0 ? `+${r.impactScore}` : r.impactScore} PTS
                  </span>
                </div>

                <p className="text-xs text-zinc-800 font-bold mt-2 leading-relaxed">
                  {r.explanation}
                </p>
              </div>
            ))}
          </div>

          {/* Collection Strategy Callout */}
          <div className="p-4 bg-[#FEF3C7] border-2 border-[#09090B] text-[#09090B]">
            <div className="text-xs font-black uppercase tracking-wider">
              RECOMMENDED ACTION STRATEGY:
            </div>
            <p className="text-xs font-bold text-zinc-900 mt-1 font-sans leading-relaxed">
              {invoice.actionDetails}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t-2 border-[#09090B] bg-[#F4F4F5] flex justify-end">
          <button
            onClick={onClose}
            className="brutal-btn px-5 py-2 text-xs uppercase"
          >
            CLOSE BREAKDOWN
          </button>
        </div>
      </div>
    </div>
  );
};
