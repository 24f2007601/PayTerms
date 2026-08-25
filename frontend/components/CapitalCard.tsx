"use client";

import React, { useState } from "react";
import { Zap, ArrowRight, CheckCircle, ShieldAlert } from "lucide-react";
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
    <div className="brutal-card p-6 bg-white border-2 border-[#09090B] shadow-[6px_6px_0px_0px_#09090B]">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 text-xs font-mono font-bold bg-[#FFE600] text-[#09090B] border-2 border-[#09090B] flex items-center gap-1.5 uppercase">
              <Zap className="w-3.5 h-3.5 text-[#09090B] fill-[#09090B]" />
              RAZORPAYX CAPITAL UNDERWRITING
            </span>
            <span className="text-xs font-mono font-bold text-zinc-700 bg-zinc-100 px-2 py-1 border border-[#09090B]">
              HEALTH SCORE: {capital.receivablesHealthScore}/100
            </span>
          </div>

          <h3 className="text-2xl font-black text-[#09090B] tracking-tight font-heading uppercase">
            BRIDGE YOUR CASH GAP WITH PRE-APPROVED CREDIT
          </h3>

          <p className="text-xs font-mono text-zinc-700 leading-relaxed">
            BASED ON YOUR AI RECOVERY TURNOVER, YOU QUALIFY FOR AN INSTANT CREDIT LINE OF{" "}
            <strong className="text-[#09090B] bg-[#D1FAE5] px-1 border border-[#09090B]">
              {formatINR(capital.preApprovedCreditLimit)}
            </strong>{" "}
            AT <span className="font-bold underline">{capital.interestRateMonthly}% / MONTH</span>.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            {capital.riskDrivers.map((driver, i) => (
              <span key={i} className="text-[11px] font-mono font-semibold text-zinc-800 flex items-center gap-1.5 bg-[#F4F4F5] px-2 py-0.5 border border-[#09090B]">
                <CheckCircle className="w-3 h-3 text-[#09090B]" />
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
            className={`brutal-btn-yellow px-6 py-3 text-xs flex items-center gap-2 uppercase font-black tracking-wider ${
              isClaimed ? "bg-emerald-200 border-2 border-[#09090B]" : ""
            }`}
          >
            <span>{isClaimed ? "CREDIT DISBURSED (₹1.8M ACTIVE)" : "CLAIM INSTANT CREDIT LINE"}</span>
            {!isClaimed && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
