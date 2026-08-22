"use client";

import React, { useState } from "react";
import { X, MessageSquare, Copy, Check, ExternalLink } from "lucide-react";
import { InvoiceItem } from "@/types";

interface WhatsAppModalProps {
  invoice: InvoiceItem | null;
  onClose: () => void;
}

export const WhatsAppModal: React.FC<WhatsAppModalProps> = ({ invoice, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [tone, setTone] = useState<"friendly" | "firm" | "discount">("friendly");

  if (!invoice) return null;

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getTemplateMessage = () => {
    const rzpLink = `https://rzp.io/i/pt_${invoice.invoiceNumber.toLowerCase().replace(/-/g, "_")}`;
    if (tone === "firm") {
      return `Dear ${invoice.buyerName},\n\nThis is a formal reminder regarding invoice *${invoice.invoiceNumber}* for *${formatINR(invoice.amount)}*, which is now *${invoice.daysOverdue} days past due*.\n\nTo ensure uninterrupted business supply, kindly settle via the instant Razorpay payment link below:\n👉 ${rzpLink}\n\nWarm regards,\nAnil Wholesale Hosiery Ltd.`;
    }
    if (tone === "discount") {
      return `Hi ${invoice.buyerName},\n\nWe appreciate our ongoing partnership! For invoice *${invoice.invoiceNumber}* (*${formatINR(invoice.amount)}*), we are offering an *instant 2% early-settlement discount* if paid by today.\n\nPay securely via Razorpay:\n👉 ${rzpLink}\n\nBest regards,\nAnil Wholesale Hosiery Ltd.`;
    }
    return `Hi ${invoice.buyerName},\n\nHope you're doing well! Quick reminder on invoice *${invoice.invoiceNumber}* for *${formatINR(invoice.amount)}* due on ${invoice.dueDate}.\n\nYou can easily complete payment through this Razorpay link:\n👉 ${rzpLink}\n\nThank you!\nAnil Wholesale Hosiery Ltd.`;
  };

  const messageText = getTemplateMessage();

  const handleCopy = () => {
    navigator.clipboard.writeText(messageText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenWhatsApp = () => {
    const encoded = encodeURIComponent(messageText);
    window.open(`https://wa.me/?text=${encoded}`, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#0D1831] border border-slate-700/80 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-start justify-between bg-emerald-950/20">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <MessageSquare className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-lg font-bold text-white font-heading">
                Send WhatsApp Nudge
              </h3>
              <p className="text-xs text-slate-400">
                To <span className="text-slate-200 font-medium">{invoice.buyerName}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tone Selector */}
        <div className="p-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Select Message Tone
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setTone("friendly")}
                className={`py-2 px-3 rounded-xl text-xs font-medium border transition-all ${
                  tone === "friendly"
                    ? "bg-blue-600/20 border-blue-500 text-blue-300"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                Friendly Reminder
              </button>
              <button
                onClick={() => setTone("firm")}
                className={`py-2 px-3 rounded-xl text-xs font-medium border transition-all ${
                  tone === "firm"
                    ? "bg-rose-600/20 border-rose-500 text-rose-300"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                Firm Due Notice
              </button>
              <button
                onClick={() => setTone("discount")}
                className={`py-2 px-3 rounded-xl text-xs font-medium border transition-all ${
                  tone === "discount"
                    ? "bg-emerald-600/20 border-emerald-500 text-emerald-300"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                2% Quick Discount
              </button>
            </div>
          </div>

          {/* Preview Box */}
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Message Preview
            </label>
            <div className="p-4 rounded-2xl bg-[#091124] border border-slate-800 text-xs text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
              {messageText}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/40 flex items-center justify-between gap-3">
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? "Copied!" : "Copy Text"}</span>
          </button>

          <button
            onClick={handleOpenWhatsApp}
            className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors shadow-lg shadow-emerald-600/20"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Open WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
};
