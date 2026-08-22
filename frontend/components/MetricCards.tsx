"use client";

import React from "react";
import { TrendingDown, AlertTriangle, ShieldCheck, IndianRupee, ArrowUpRight } from "lucide-react";
import { SummaryMetrics } from "@/types";

interface MetricCardsProps {
  metrics: SummaryMetrics | null;
}

export const MetricCards: React.FC<MetricCardsProps> = ({ metrics }) => {
  if (!metrics) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-slate-900/60 border border-slate-800" />
        ))}
      </div>
    );
  }

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Receivables */}
      <div className="glass-card p-5 rounded-2xl border border-slate-800/80">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Outstanding AR
          </span>
          <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
            <IndianRupee className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight text-white font-heading">
            {formatINR(metrics.totalReceivables)}
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Across <span className="text-slate-200 font-medium">{metrics.openInvoicesCount}</span> open buyer invoices
        </p>
      </div>

      {/* High-Risk AR */}
      <div className="glass-card p-5 rounded-2xl border border-rose-950/40 bg-rose-950/10">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-rose-300">
            Capital At Severe Risk
          </span>
          <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400">
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight text-rose-400 font-heading">
            {formatINR(metrics.highRiskAmount)}
          </span>
        </div>
        <p className="mt-1 text-xs text-rose-300/80">
          <span className="font-semibold text-rose-300">{metrics.highRiskInvoicesCount} invoices</span> require urgent collection
        </p>
      </div>

      {/* Projected Recovery Lift */}
      <div className="glass-card p-5 rounded-2xl border border-emerald-950/40 bg-emerald-950/10">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
            Projected Recovery Lift
          </span>
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight text-emerald-400 font-heading">
            {formatINR(metrics.projectedRecoverableLift)}
          </span>
        </div>
        <p className="mt-1 text-xs text-emerald-300/80">
          Estimated 30-day cash gain with AI prioritization
        </p>
      </div>

      {/* Health Score */}
      <div className="glass-card p-5 rounded-2xl border border-slate-800/80">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Receivables Health Index
          </span>
          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight text-white font-heading">
            {metrics.receivablesHealthScore}
          </span>
          <span className="text-xs font-semibold text-slate-400">/ 100</span>
        </div>
        <div className="mt-2 w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              metrics.receivablesHealthScore >= 70
                ? "bg-emerald-400"
                : metrics.receivablesHealthScore >= 50
                ? "bg-amber-400"
                : "bg-rose-400"
            }`}
            style={{ width: `${metrics.receivablesHealthScore}%` }}
          />
        </div>
      </div>
    </div>
  );
};
