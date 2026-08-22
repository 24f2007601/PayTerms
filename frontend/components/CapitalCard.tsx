"use client";

import React, { useState } from "react";
import { Sparkles, ArrowRight, ShieldCheck, CheckCircle2, Zap } from "lucide-react";
import { CapitalHealth } from "@/types";

interface CapitalCardProps {
  capital: CapitalHealth | null;
}

export const CapitalCard: React.FC<CapitalCardProps> = ({ capital }) => {
  const [isClaimed, setIsClaimed] = useState(false);

  if (!capital) return null;

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="relative overflow-hidden rounded-3xl p-6 border border-blue-500/30 bg-gradient-to-br from-[#0D2149] via-[#0E1B38] to-[#0A1226] shadow-2xl">
      {/* Decorative Glow */}
      <div className="absolute -right-16 -top-16 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1">
              <Zap className="w-3 h-3 text-blue-400" />
              RazorpayX Capital Underwriting
            </span>
            <span className="text-xs text-slate-400">
              Receivables Health: <strong className="text-white">{capital.receivablesHealthScore}/100</strong>
            </span>
          </div>

          <h3 className="text-xl font-bold text-white tracking-tight font-heading">
            Bridge Your Working Capital Gap: Pre-Approved Instant Line of Credit
          </h3>

          <p className="text-xs text-slate-300 leading-relaxed">
            Based on your receivables turnover and AI collection rate, you qualify for an instant credit line of{" "}
            <span className="text-emerald-400 font-bold text-sm">
              {formatINR(capital.preApprovedCreditLimit)}
            </span>{" "}
            at just <span className="text-slate-100 font-semibold">{capital.interestRateMonthly}% / month</span> to prevent supply bottlenecks.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            {capital.riskDrivers.map((driver, i) => (
              <span key={i} className="text-[11px] text-slate-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-blue-400 shrink-0" />
                {driver}
              </span>
            ))}
          </div>
        </div>

        {/* CTA Button */}
        <div className="shrink-0 flex items-center">
          <button
            onClick={() => setIsClaimed(true)}
            disabled={isClaimed}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-bold transition-all shadow-xl ${
              isClaimed
                ? "bg-emerald-600/30 border border-emerald-500/50 text-emerald-300"
                : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-600/30 hover:scale-105 active:scale-95"
            }`}
          >
            <span>{isClaimed ? "Credit Line Active (₹1.8M Disbursed)" : "Claim Instant Credit Line"}</span>
            {!isClaimed && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
