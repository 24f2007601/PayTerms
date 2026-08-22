"use client";

import React from "react";
import { ShieldCheck, RefreshCw, Sparkles, Building2 } from "lucide-react";

interface NavbarProps {
  onRescore: () => void;
  isRescoring: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ onRescore, isRescoring }) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-[#070D1E]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand & Track */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/20 text-white font-bold text-lg">
            PT
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight text-white font-heading">
                PayTerms
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <Sparkles className="w-2.5 h-2.5 mr-1" />
                AI Recovery
              </span>
            </div>
            <p className="text-xs text-slate-400">By RazorpayX Engine</p>
          </div>
        </div>

        {/* Merchant Profile & Live Status */}
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-xs text-slate-300">
            <Building2 className="w-3.5 h-3.5 text-blue-400" />
            <span className="font-medium text-slate-200">Anil Wholesale Hosiery Ltd.</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-1" />
          </div>

          <button
            onClick={onRescore}
            disabled={isRescoring}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 active:scale-95 text-white transition-all shadow-md shadow-blue-600/20 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRescoring ? "animate-spin" : ""}`} />
            <span>{isRescoring ? "Scoring..." : "Rescore ML"}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
