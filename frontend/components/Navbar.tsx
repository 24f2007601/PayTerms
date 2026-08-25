"use client";

import React from "react";
import { ShieldCheck, RefreshCw, Zap, Building2, Terminal } from "lucide-react";

interface NavbarProps {
  onRescore: () => void;
  isRescoring: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ onRescore, isRescoring }) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b-2 border-[#09090B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand & Track */}
        <div className="flex items-center gap-3">
          <div className="flaticon-box bg-[#FFE600]">
            <Terminal className="w-5 h-5 text-[#09090B]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight text-[#09090B] font-heading uppercase">
                PayTerms
              </span>
              <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-mono font-bold bg-[#09090B] text-white border border-[#09090B]">
                <Zap className="w-3 h-3 mr-1 text-[#FFE600]" />
                TRACK 3: AI RECOVERY
              </span>
            </div>
            <p className="text-[11px] font-mono text-zinc-600">RAZORPAY AR INTELLIGENCE LAYER</p>
          </div>
        </div>

        {/* Merchant Profile & Live Status */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 border-2 border-[#09090B] bg-[#F4F4F5] text-xs font-mono font-bold text-[#09090B]">
            <Building2 className="w-4 h-4 text-[#09090B]" />
            <span>ANIL WHOLESALE HOSIERY LTD.</span>
            <span className="w-2 h-2 bg-emerald-500 border border-[#09090B] ml-1" />
          </div>

          <button
            onClick={onRescore}
            disabled={isRescoring}
            className="brutal-btn-yellow px-4 py-2 text-xs flex items-center gap-2 uppercase tracking-wide"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRescoring ? "animate-spin" : ""}`} />
            <span>{isRescoring ? "SCORING..." : "RESCORE ML"}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
