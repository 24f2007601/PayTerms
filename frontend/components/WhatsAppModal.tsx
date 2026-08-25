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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white border-4 border-[#09090B] shadow-[8px_8px_0px_0px_#09090B] w-full max-w-lg overflow-hidden font-mono">
        {/* Header */}
        <div className="p-5 border-b-2 border-[#09090B] bg-[#D1FAE5] flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flaticon-box bg-white">
              <MessageSquare className="w-5 h-5 text-[#09090B]" />
            </div>
            <div>
              <h3 className="text-xl font-black text-[#09090B] font-heading uppercase tracking-tight">
                SEND WHATSAPP NUDGE
              </h3>
              <p className="text-xs font-bold text-zinc-700">
                TO: {invoice.buyerName.toUpperCase()}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="flaticon-box bg-white hover:bg-zinc-200 transition-colors"
          >
            <X className="w-5 h-5 text-[#09090B]" />
          </button>
        </div>

        {/* Tone Selector */}
        <div className="p-6 space-y-4">
          <div>
            <label className="text-xs font-black uppercase text-[#09090B] block mb-2">
              SELECT MESSAGE TONE:
            </label>
            <div className="grid grid-cols-3 gap-2 text-xs font-bold">
              <button
                onClick={() => setTone("friendly")}
                className={`py-2 px-2 border-2 border-[#09090B] transition-all uppercase ${
                  tone === "friendly"
                    ? "bg-[#09090B] text-white"
                    : "bg-white text-[#09090B] hover:bg-zinc-100"
                }`}
              >
                FRIENDLY
              </button>
              <button
                onClick={() => setTone("firm")}
                className={`py-2 px-2 border-2 border-[#09090B] transition-all uppercase ${
                  tone === "firm"
                    ? "bg-[#E11D48] text-white"
                    : "bg-white text-[#09090B] hover:bg-zinc-100"
                }`}
              >
                FIRM DUE
              </button>
              <button
                onClick={() => setTone("discount")}
                className={`py-2 px-2 border-2 border-[#09090B] transition-all uppercase ${
                  tone === "discount"
                    ? "bg-[#FFE600] text-[#09090B]"
                    : "bg-white text-[#09090B] hover:bg-zinc-100"
                }`}
              >
                2% DISCOUNT
              </button>
            </div>
          </div>

          {/* Preview Box */}
          <div>
            <label className="text-xs font-black uppercase text-[#09090B] block mb-2">
              MESSAGE PREVIEW:
            </label>
            <div className="p-4 bg-[#F4F4F5] border-2 border-[#09090B] text-xs text-[#09090B] whitespace-pre-wrap font-sans font-medium leading-relaxed">
              {messageText}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t-2 border-[#09090B] bg-[#F4F4F5] flex items-center justify-between gap-3">
          <button
            onClick={handleCopy}
            className="brutal-btn px-4 py-2 text-xs flex items-center gap-2 uppercase"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? "COPIED!" : "COPY TEXT"}</span>
          </button>

          <button
            onClick={handleOpenWhatsApp}
            className="brutal-btn-yellow px-5 py-2 text-xs flex items-center gap-2 uppercase font-black"
          >
            <ExternalLink className="w-4 h-4" />
            <span>OPEN WHATSAPP</span>
          </button>
        </div>
      </div>
    </div>
  );
};
