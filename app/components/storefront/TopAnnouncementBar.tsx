"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  X,
  ArrowUpRight,
  Sparkles,
  Megaphone,
} from "lucide-react";
import {
  AnnouncementItem,
  getPublicActiveAnnouncements,
} from "@/lib/announcementService";

const DISMISSED_STORAGE_KEY = "em_dismissed_announcements_v1";

export default function TopAnnouncementBar() {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Load dismissed IDs and fetch active announcements
  useEffect(() => {
    try {
      const stored = localStorage.getItem(DISMISSED_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) setDismissedIds(parsed);
      }
    } catch {
      // Ignore storage access errors in private browsing
    }

    getPublicActiveAnnouncements()
      .then((data) => {
        setAnnouncements(data);
      })
      .finally(() => setLoaded(true));
  }, []);

  // Filter out announcements the visitor already closed
  const visibleItems = useMemo(() => {
    return announcements.filter((a) => !dismissedIds.includes(a.public_id));
  }, [announcements, dismissedIds]);

  // Keep index valid when items are dismissed
  useEffect(() => {
    if (currentIndex >= visibleItems.length) {
      setCurrentIndex(0);
    }
  }, [visibleItems.length, currentIndex]);

  // Auto-cycle every 5.5 seconds unless paused or only 1 announcement exists
  useEffect(() => {
    if (visibleItems.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % visibleItems.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [visibleItems.length, isPaused]);

  const handleNext = () => {
    if (visibleItems.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % visibleItems.length);
  };

  const handlePrev = () => {
    if (visibleItems.length <= 1) return;
    setCurrentIndex(
      (prev) => (prev - 1 + visibleItems.length) % visibleItems.length
    );
  };

  const handleDismissCurrent = (publicId: string) => {
    const updated = Array.from(new Set([...dismissedIds, publicId]));
    setDismissedIds(updated);
    try {
      localStorage.setItem(DISMISSED_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage write errors
    }
  };

  // Hide bar cleanly while loading or if no announcements remain
  if (!loaded || visibleItems.length === 0) {
    return null;
  }

  const current = visibleItems[currentIndex] || visibleItems[0];

  // Friendly human label for the small pill badge
  const getFriendlyTag = (type: string) => {
    switch (type) {
      case "PROMOTION":
        return "Special Offer";
      case "SUCCESS":
        return "Good News";
      case "WARNING":
        return "Important Notice";
      default:
        return "Update";
    }
  };

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="w-full bg-[#172B15] text-white border-b border-[#8CC63F]/25 relative z-50"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 h-10 sm:h-11 flex items-center justify-between gap-2">
        {/* Left: Previous Cycle Control (shown when multiple announcements exist) */}
        <div className="flex items-center shrink-0">
          {visibleItems.length > 1 ? (
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous update"
              className="p-1 rounded-full text-neutral-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-[#8CC63F] hidden sm:block" />
          )}
        </div>

        {/* Center: Smooth Animated Announcement Copy */}
        <div className="flex-1 min-w-0 flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.public_id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="flex items-center justify-center gap-2 sm:gap-3 text-xs truncate"
            >
              {/* Friendly Pill Tag */}
              <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#8CC63F]/20 text-[#8CC63F] shrink-0">
                {getFriendlyTag(current.announcement_type)}
              </span>

              {/* Headline + Message */}
              <p className="truncate text-neutral-100">
                <strong className="font-semibold text-white mr-1.5">
                  {current.title}:
                </strong>
                <span className="text-neutral-200">{current.message}</span>
              </p>

              {/* Optional Direct Action Button */}
              {current.button_text && current.button_url && (
                <a
                  href={current.button_url}
                  className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-[#8CC63F] text-[#172B15] font-bold text-[10px] uppercase tracking-wider hover:bg-[#9ed652] transition-colors shrink-0"
                >
                  <span>{current.button_text}</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right: Next Cycle, "View All" Link & Dismiss Button */}
        <div className="flex items-center space-x-1.5 sm:space-x-2.5 shrink-0">
          {visibleItems.length > 1 && (
            <>
              <span className="hidden sm:inline font-mono text-[10px] text-neutral-400">
                {currentIndex + 1}/{visibleItems.length}
              </span>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next update"
                className="p-1 rounded-full text-neutral-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* Direct link to the dedicated All Announcements page */}
          <Link
            href="/announcements"
            className="hidden sm:inline-flex items-center space-x-1 text-[11px] font-semibold text-[#8CC63F] hover:underline whitespace-nowrap pl-1"
          >
            <Megaphone className="w-3 h-3" />
            <span>All updates</span>
          </Link>

          <button
            type="button"
            onClick={() => handleDismissCurrent(current.public_id)}
            aria-label="Close this update"
            title="Hide this update"
            className="p-1 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}