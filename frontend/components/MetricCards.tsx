"use client";

import React from "react";
import { AlertOctagon, TrendingUp, ShieldAlert, DollarSign, ArrowUpRight } from "lucide-react";
import { SummaryMetrics } from "@/types";

interface MetricCardsProps {
  metrics: SummaryMetrics | null;
}

export const MetricCards: React.FC<MetricCardsProps> = ({ metrics }) => {
  if (!metrics) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 bg-white border-2 border-[#09090B] shadow-[4px_4px_0px_0px_#09090B]" />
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
      <div className="brutal-card p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-600">
            TOTAL OUTSTANDING AR
          </span>
          <div className="flaticon-box bg-[#F4F4F5]">
            <DollarSign className="w-4 h-4 text-[#09090B]" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-black tracking-tight text-[#09090B] font-mono">
            {formatINR(metrics.totalReceivables)}
          </div>
        </div>
        <p className="mt-2 text-xs font-mono text-zinc-500">
          <strong className="text-[#09090B] font-bold">{metrics.openInvoicesCount} OPEN INVOICES</strong>
        </p>
      </div>

      {/* High-Risk AR */}
      <div className="brutal-card p-5 bg-[#FFE4E6]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#9F1239]">
            CAPITAL AT SEVERE RISK
          </span>
          <div className="flaticon-box bg-[#FFF1F2]">
            <AlertOctagon className="w-4 h-4 text-[#E11D48]" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-black tracking-tight text-[#9F1239] font-mono">
            {formatINR(metrics.highRiskAmount)}
          </div>
        </div>
        <p className="mt-2 text-xs font-mono text-[#BE123C] font-semibold">
          {metrics.highRiskInvoicesCount} INVOICES NEED IMMEDIATE CHASE
        </p>
      </div>

      {/* Projected Recovery Lift */}
      <div className="brutal-card p-5 bg-[#D1FAE5]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#065F46]">
            PROJECTED RECOVERY LIFT
          </span>
          <div className="flaticon-box bg-[#ECFDF5]">
            <ArrowUpRight className="w-4 h-4 text-[#059669]" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-black tracking-tight text-[#065F46] font-mono">
            {formatINR(metrics.projectedRecoverableLift)}
          </div>
        </div>
        <p className="mt-2 text-xs font-mono text-[#047857]">
          +22% RECOVERY GAIN VIA AI PRIORITY
        </p>
      </div>

      {/* Health Score */}
      <div className="brutal-card p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-600">
            RECEIVABLES HEALTH INDEX
          </span>
          <div className="flaticon-box bg-[#FFE600]">
            <ShieldAlert className="w-4 h-4 text-[#09090B]" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2 font-mono">
          <span className="text-2xl font-black tracking-tight text-[#09090B]">
            {metrics.receivablesHealthScore}
          </span>
          <span className="text-xs font-bold text-zinc-500">/ 100</span>
        </div>
        <div className="mt-3 w-full bg-zinc-200 border border-[#09090B] h-3">
          <div
            className={`h-full ${
              metrics.receivablesHealthScore >= 70
                ? "bg-emerald-500"
                : metrics.receivablesHealthScore >= 50
                ? "bg-amber-400"
                : "bg-rose-500"
            }`}
            style={{ width: `${metrics.receivablesHealthScore}%` }}
          />
        </div>
      </div>
    </div>
  );
};
