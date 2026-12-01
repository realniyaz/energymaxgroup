"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { X, CheckCircle2, ShieldCheck, ArrowRight, Landmark } from "lucide-react";

const STORAGE_KEY = "em_hsn_2106_announcement_seen";

export default function GstAnnouncementModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Check if the user has already seen the popup in this session
    const hasSeen = sessionStorage.getItem(STORAGE_KEY);
    if (!hasSeen) {
      // Slight 600ms delay for a smooth, non-jarring entrance after page load
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, []);

  // Lock body scroll and listen for Escape key when open
  useEffect(() => {
    if (!isOpen) return;

    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleClose = () => {
    sessionStorage.setItem(STORAGE_KEY, "true");
    setIsOpen(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gst-modal-title"
        >
          {/* Smooth Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={handleClose}
            className="fixed inset-0 bg-[#172B15]/60 backdrop-blur-xs"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg bg-white rounded-3xl border border-[#2D5A1E]/20 shadow-2xl overflow-hidden text-[#172B15]"
          >
            {/* Top Brand Accent Strip */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#172B15] via-[#2D5A1E] to-[#8CC63F]" />

            {/* Close (Cross) Button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close announcement"
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-[#FAFAF7] hover:bg-neutral-200/80 border border-neutral-200/80 flex items-center justify-center text-neutral-500 hover:text-[#172B15] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-6 sm:p-8 space-y-6">
              {/* Brand Logo & Official Tag */}
              <div className="flex flex-col items-center text-center space-y-3 pt-1">
                <div className="relative w-14 h-14 flex items-center justify-center">
                  <Image
                    src="/icon.png"
                    alt="EnergyMax Group"
                    fill
                    className="object-contain"
                    priority
                  />
                </div>

                <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#F2F8ED] border border-[#8CC63F]/40">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2D5A1E]" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2D5A1E]">
                    Official Regulatory Update
                  </span>
                </div>

                <h2
                  id="gst-modal-title"
                  className="text-2xl sm:text-3xl font-light tracking-tight text-[#172B15]"
                >
                  Congratulations!
                </h2>
              </div>

              {/* Structured Corporate Highlight Grid */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="p-4 rounded-2xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-center space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 block">
                    Classified Under
                  </span>
                  <p className="text-xl sm:text-2xl font-bold font-mono text-[#172B15]">
                    HSN 2106
                  </p>
                  <span className="text-[11px] text-[#639E1F] font-medium block">
                    Approved Category
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#F2F8ED] border border-[#639E1F]/30 text-center space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#2D5A1E] block">
                    Revised Tax Rate
                  </span>
                  <p className="text-xl sm:text-2xl font-bold font-mono text-[#2D5A1E]">
                    5% GST
                  </p>
                  <span className="text-[11px] text-[#2D5A1E]/80 font-medium block">
                    Minimum General Slab
                  </span>
                </div>
              </div>

              {/* Formal Gratitude Message */}
              <div className="p-4 rounded-2xl bg-[#FAFAF7] border border-neutral-200/70 flex items-start space-x-3">
                <div className="w-8 h-8 rounded-xl bg-white border border-[#2D5A1E]/15 flex items-center justify-center shrink-0 mt-0.5 text-[#2D5A1E]">
                  <Landmark className="w-4 h-4" />
                </div>
                <p className="text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                  We sincerely thank the{" "}
                  <strong className="text-[#172B15] font-semibold">
                    Government of India
                  </strong>{" "}
                  for reducing the tax rate under{" "}
                  <strong className="text-[#172B15] font-semibold">
                    HSN Code 2106
                  </strong>{" "}
                  to the minimum general slab of{" "}
                  <strong className="text-[#2D5A1E] font-semibold">5%</strong>,
                  making daily wellness formulations more affordable for every household.
                </p>
              </div>

              {/* Action Footer */}
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
                <Link
                  href="/shop"
                  onClick={handleClose}
                  className="w-full py-3.5 px-6 rounded-2xl bg-[#172B15] hover:bg-[#2D5A1E] text-white text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center space-x-2 shadow-md shadow-[#172B15]/10"
                >
                  <span>Explore Catalog</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full sm:w-auto py-3.5 px-5 rounded-2xl bg-neutral-100 hover:bg-neutral-200/80 text-neutral-700 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}