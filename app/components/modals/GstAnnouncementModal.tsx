"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";

const STORAGE_KEY = "em_maxilin_hsn_2106_announcement_seen";

const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.22, ease: [0.4, 0, 1, 1], delay: 0.04 },
  },
};

const modalVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.96,
    y: 14,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.05,
      delayChildren: 0.06,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 10,
    transition: {
      duration: 0.2,
      ease: [0.4, 0, 1, 1],
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function GstAnnouncementModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const hasSeen = sessionStorage.getItem(STORAGE_KEY);
    if (!hasSeen) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 600);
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
          {/* Backdrop */}
          <motion.div
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={handleClose}
            className="fixed inset-0 bg-[#172B15]/60 backdrop-blur-xs"
          />

          {/* Modal Container */}
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-[#2D5A1E]/20 shadow-2xl overflow-hidden text-[#172B15]"
          >
            {/* Top Corporate Accent Bar */}
            <div className="h-1 w-full bg-[#2D5A1E]" />

            {/* Top-Right Close Button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close announcement"
              className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-[#FAFAF7] hover:bg-neutral-200/80 border border-neutral-200 flex items-center justify-center text-neutral-500 hover:text-[#172B15] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-6 sm:p-8 space-y-6">
              {/* Centered Brand & Title Block */}
              <motion.div
                variants={itemVariants}
                className="flex flex-col items-center text-center space-y-2.5"
              >
                <div className="relative w-12 h-12">
                  <Image
                    src="/icon.png"
                    alt="EnergyMax Group"
                    fill
                    sizes="48px"
                    className="object-contain"
                    priority
                  />
                </div>

                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#2D5A1E]">
                  Official Regulatory Notice
                </span>

                <h2
                  id="gst-modal-title"
                  className="text-2xl sm:text-3xl font-light tracking-tight text-[#172B15]"
                >
                  Congratulations!
                </h2>

                <p className="text-xs sm:text-sm text-neutral-500">
                  Tax Rationalization Update for{" "}
                  <span className="font-semibold text-[#172B15]">maXilin</span>
                </p>
              </motion.div>

              {/* Equal-Height Symmetric Data Columns */}
              <motion.div
                variants={itemVariants}
                className="grid grid-cols-2 gap-3"
              >
                <div className="p-4 rounded-xl bg-[#FAFAF7] border border-neutral-200/90 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500">
                    HSN Code
                  </span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-[#172B15] mt-1">
                    2106
                  </span>
                  <span className="text-[11px] text-neutral-500 mt-0.5">
                    maXilin
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-[#F2F8ED] border border-[#2D5A1E]/25 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#2D5A1E]">
                    Revised Tax Rate
                  </span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-[#172B15] mt-1">
                    5% GST
                  </span>
                  <span className="text-[11px] text-[#2D5A1E] font-medium mt-0.5">
                    Min. General Slab
                  </span>
                </div>
              </motion.div>

              {/* Formal Corporate Statement */}
              <motion.div
                variants={itemVariants}
                className="p-4 rounded-xl bg-[#FAFAF7] border border-neutral-200/80 text-center"
              >
                <p className="text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                  Our product{" "}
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
                  </strong>
                  .
                </p>
              </motion.div>

              {/* Equal-Height Action Buttons */}
              <motion.div
                variants={itemVariants}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <Link
                  href="/shop"
                  onClick={handleClose}
                  className="h-11 px-5 rounded-xl bg-[#172B15] hover:bg-[#2D5A1E] text-white text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center text-center"
                >
                  Shop maXilin
                </Link>

                <button
                  type="button"
                  onClick={handleClose}
                  className="h-11 px-5 rounded-xl bg-neutral-100 hover:bg-neutral-200/80 text-neutral-700 text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center text-center cursor-pointer"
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