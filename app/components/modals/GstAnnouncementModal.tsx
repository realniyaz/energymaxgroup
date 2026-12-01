"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { X, ShieldCheck, ArrowRight, Landmark, CheckCircle2 } from "lucide-react";

const STORAGE_KEY = "em_maxilin_hsn_2106_announcement_seen";

const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.25, ease: [0.4, 0, 1, 1], delay: 0.05 },
  },
};

const modalVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.93,
    y: 22,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 340,
      damping: 28,
      mass: 0.85,
      staggerChildren: 0.06,
      delayChildren: 0.08,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 14,
    transition: {
      duration: 0.22,
      ease: [0.4, 0, 1, 1],
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function GstAnnouncementModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const hasSeen = sessionStorage.getItem(STORAGE_KEY);
    if (!hasSeen) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 650);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = useCallback(() => {
    sessionStorage.setItem(STORAGE_KEY, "true");
    setIsOpen(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleClose]);

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gst-modal-title"
        >
          {/* Smooth Glass Backdrop */}
          <motion.div
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={handleClose}
            className="fixed inset-0 bg-[#172B15]/65 backdrop-blur-sm"
          />

          {/* Main Corporate Modal Surface */}
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative z-10 w-full max-w-lg bg-white rounded-3xl border border-[#2D5A1E]/20 shadow-[0_25px_70px_-15px_rgba(23,43,21,0.35)] overflow-hidden text-[#172B15]"
          >
            {/* Top Brand Accent Bar */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#172B15] via-[#2D5A1E] to-[#8CC63F]" />

            {/* Subtle Ambient Radial Glow */}
            <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-48 bg-[#8CC63F]/10 rounded-full blur-3xl" />

            {/* Tactile Cross Button */}
            <motion.button
              type="button"
              onClick={handleClose}
              whileHover={{ scale: 1.06, rotate: 90 }}
              whileTap={{ scale: 0.94 }}
              transition={{ duration: 0.2 }}
              aria-label="Close announcement"
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-[#FAFAF7] hover:bg-[#F2F8ED] border border-neutral-200/90 hover:border-[#2D5A1E]/30 flex items-center justify-center text-neutral-500 hover:text-[#172B15] transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#2D5A1E]/30"
            >
              <X className="w-4 h-4" />
            </motion.button>

            <div className="relative p-6 sm:p-8 space-y-6">
              {/* Brand Logo & Official Header */}
              <motion.div
                variants={itemVariants}
                className="flex flex-col items-center text-center space-y-3 pt-1"
              >
                <div className="relative w-14 h-14 flex items-center justify-center rounded-2xl bg-[#FAFAF7] border border-[#2D5A1E]/10 p-1.5 shadow-2xs">
                  <Image
                    src="/icon.png"
                    alt="EnergyMax Group"
                    fill
                    sizes="56px"
                    className="object-contain p-1"
                    priority
                  />
                </div>

                <div className="inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full bg-[#F2F8ED] border border-[#8CC63F]/45">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2D5A1E]" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#2D5A1E]">
                    Official Regulatory Update
                  </span>
                </div>

                <div className="space-y-1">
                  <h2
                    id="gst-modal-title"
                    className="text-2xl sm:text-3xl font-light tracking-tight text-[#172B15]"
                  >
                    Congratulations!
                  </h2>
                  <p className="text-xs sm:text-sm text-neutral-500 font-medium">
                    Tax Rationalization Notice for{" "}
                    <span className="text-[#172B15] font-bold">maXilin</span>
                  </p>
                </div>
              </motion.div>

              {/* High-Contrast Regulatory Data Cards */}
              <motion.div
                variants={itemVariants}
                className="grid grid-cols-2 gap-3 sm:gap-4"
              >
                <div className="p-4 sm:p-5 rounded-2xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-center space-y-1.5 transition-colors hover:border-[#2D5A1E]/30">
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-400 block">
                    HSN Classification
                  </span>
                  <p className="text-2xl sm:text-[26px] font-bold font-mono tracking-tight tabular-nums text-[#172B15]">
                    2106
                  </p>
                  <span className="inline-flex items-center justify-center space-x-1 text-[11px] text-[#2D5A1E] font-medium">
                    <CheckCircle2 className="w-3 h-3 text-[#639E1F]" />
                    <span>maXilin Series</span>
                  </span>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-[#F2F8ED] to-[#E8F3DF]/70 border border-[#639E1F]/35 text-center space-y-1.5 shadow-2xs">
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#2D5A1E] block">
                    Revised GST Rate
                  </span>
                  <p className="text-2xl sm:text-[26px] font-bold font-mono tracking-tight tabular-nums text-[#172B15]">
                    5%
                  </p>
                  <span className="inline-flex items-center justify-center space-x-1.5 text-[11px] text-[#2D5A1E] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#639E1F] animate-pulse" />
                    <span>Min. General Slab</span>
                  </span>
                </div>
              </motion.div>

              {/* Government of India Acknowledgment Card */}
              <motion.div
                variants={itemVariants}
                className="p-4 sm:p-4.5 rounded-2xl bg-[#FAFAF7] border border-neutral-200/80 flex items-start space-x-3.5"
              >
                <div className="w-9 h-9 rounded-xl bg-white border border-[#2D5A1E]/15 flex items-center justify-center shrink-0 mt-0.5 text-[#2D5A1E] shadow-2xs">
                  <Landmark className="w-4 h-4" />
                </div>
                <p className="text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                  Our flagship product{" "}
                  <strong className="text-[#172B15] font-semibold">
                    maXilin
                  </strong>{" "}
                  is now classified under{" "}
                  <strong className="text-[#172B15] font-semibold">
                    HSN Code 2106
                  </strong>{" "}
                  with the tax rate reduced to the minimum general slab of{" "}
                  <strong className="text-[#2D5A1E] font-semibold">5%</strong>.
                  We extend our sincere gratitude to the{" "}
                  <strong className="text-[#172B15] font-semibold">
                    Government of India
                  </strong>{" "}
                  for this progressive initiative.
                </p>
              </motion.div>

              {/* Primary & Secondary Action Footer */}
              <motion.div
                variants={itemVariants}
                className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3 pt-1"
              >
                <Link
                  href="/shop"
                  onClick={handleClose}
                  className="w-full py-3.5 px-6 rounded-2xl bg-[#172B15] hover:bg-[#2D5A1E] active:scale-[0.99] text-white text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center space-x-2 shadow-lg shadow-[#172B15]/15 group"
                >
                  <span>Shop maXilin</span>
                  <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform duration-200" />
                </Link>

                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full sm:w-auto py-3.5 px-5 rounded-2xl bg-neutral-100 hover:bg-neutral-200/80 active:scale-[0.98] text-neutral-700 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shrink-0"
                >
                  Continue
                </button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}