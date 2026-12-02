"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  AnnouncementItem,
  AnnouncementType,
} from "@/lib/announcementService";

interface AnnouncementCardsProps {
  items: AnnouncementItem[];
  loading: boolean;
}

type FilterCategory = "ALL" | AnnouncementType;

const CATEGORY_TABS: { id: FilterCategory; label: string }[] = [
  { id: "ALL", label: "All Updates" },
  { id: "PROMOTION", label: "Programs & Offers" },
  { id: "SUCCESS", label: "Milestones" },
  { id: "INFO", label: "General Notices" },
  { id: "WARNING", label: "Service Advisories" },
];

function getTypeStyle(type: AnnouncementType) {
  switch (type) {
    case "PROMOTION":
      return {
        label: "Program & Offer",
        badgeClass: "bg-amber-50 text-amber-900 border-amber-200/90",
        accentBorder: "border-t-2 border-t-amber-600",
      };
    case "SUCCESS":
      return {
        label: "Milestone",
        badgeClass: "bg-[#F2F8ED] text-[#2D5A1E] border-[#2D5A1E]/25",
        accentBorder: "border-t-2 border-t-[#639E1F]",
      };
    case "WARNING":
      return {
        label: "Service Advisory",
        badgeClass: "bg-red-50 text-red-900 border-red-200/90",
        accentBorder: "border-t-2 border-t-red-600",
      };
    case "INFO":
    default:
      return {
        label: "Official Notice",
        badgeClass: "bg-neutral-100 text-neutral-800 border-neutral-200",
        accentBorder: "border-t-2 border-t-[#172B15]",
      };
  }
}

export default function AnnouncementCards({
  items,
  loading,
}: AnnouncementCardsProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<FilterCategory>("ALL");

  const filteredItems = useMemo(() => {
    if (selectedCategory === "ALL") return items;
    return items.filter((item) => item.announcement_type === selectedCategory);
  }, [items, selectedCategory]);

  return (
    <section className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-10">
      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200/80 pb-5">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_TABS.map((tab) => {
            const active = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                  active
                    ? "bg-[#172B15] text-white"
                    : "bg-white text-neutral-600 border border-neutral-200 hover:border-[#2D5A1E] hover:text-[#172B15]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-neutral-500 font-medium">
          Showing {filteredItems.length} of {items.length}
        </span>
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-64 rounded-2xl bg-white border border-neutral-200/80 p-8 animate-pulse space-y-4"
            >
              <div className="h-4 w-28 bg-neutral-100 rounded" />
              <div className="h-6 w-3/4 bg-neutral-100 rounded" />
              <div className="space-y-2 pt-2">
                <div className="h-3 w-full bg-neutral-100 rounded" />
                <div className="h-3 w-5/6 bg-neutral-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        /* Clean Empty State */
        <div className="bg-white rounded-2xl border border-neutral-200/90 p-12 sm:p-16 text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-xl font-serif text-[#172B15]">
            No Announcements in This Category
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
            There are currently no active notices under this filter. You can
            view all published updates or return to our product catalog.
          </p>
          <div className="pt-2 flex items-center justify-center gap-3">
            {selectedCategory !== "ALL" && (
              <button
                type="button"
                onClick={() => setSelectedCategory("ALL")}
                className="px-5 py-2.5 rounded-lg border border-neutral-300 text-xs font-bold uppercase tracking-wider text-[#172B15] hover:bg-neutral-50 cursor-pointer"
              >
                Show All Updates
              </button>
            )}
            <Link
              href="/shop"
              className="px-5 py-2.5 rounded-lg bg-[#172B15] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#2D5A1E] transition-colors"
            >
              Explore Formulations
            </Link>
          </div>
        </div>
      ) : (
        /* Corporate Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {filteredItems.map((item) => {
            const style = getTypeStyle(item.announcement_type);

            return (
              <article
                key={item.public_id}
                className={`bg-white rounded-2xl border border-neutral-200/90 shadow-xs hover:shadow-md transition-shadow overflow-hidden flex flex-col justify-between ${style.accentBorder}`}
              >
                <div>
                  {/* Optional Full-Bleed Card Image */}
                  {item.image_url && (
                    <div className="w-full h-52 bg-neutral-100 border-b border-neutral-100 overflow-hidden">
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  )}

                  <div className="p-6 sm:p-8 space-y-4">
                    {/* Top Row: Category Label & Publication Date */}
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`inline-block px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${style.badgeClass}`}
                      >
                        {style.label}
                      </span>

                      <time
                        dateTime={item.created_at}
                        className="text-xs font-mono text-neutral-400"
                      >
                        {new Date(item.created_at).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </time>
                    </div>

                    {/* Headline */}
                    <h2 className="text-xl sm:text-2xl font-serif font-normal text-[#172B15] leading-snug">
                      {item.title}
                    </h2>

                    {/* Body Copy */}
                    <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed whitespace-pre-line">
                      {item.message}
                    </p>
                  </div>
                </div>

                {/* Card Footer: CTA & Validity Window */}
                {(item.button_text && item.button_url) || item.end_at ? (
                  <div className="px-6 sm:px-8 py-4 bg-[#FAFAF7] border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3">
                    {item.button_text && item.button_url ? (
                      <a
                        href={item.button_url}
                        className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-[#172B15] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#2D5A1E] transition-colors"
                      >
                        <span>{item.button_text}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <span />
                    )}

                    {item.end_at && (
                      <span className="text-[11px] font-mono text-neutral-500">
                        Effective through{" "}
                        {new Date(item.end_at).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    )}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}