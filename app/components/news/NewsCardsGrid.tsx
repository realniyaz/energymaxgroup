"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import {
  NewsItem,
  resolveNewsCoverImage,
} from "@/lib/services/newsService";

interface Props {
  items: NewsItem[];
  totalItems: number;
  loading: boolean;
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}

export default function NewsCardsGrid({
  items,
  totalItems,
  loading,
  page,
  totalPages,
  onPageChange,
}: Props) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {Array.from({ length: 9 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-2xl bg-white border border-neutral-200/80 overflow-hidden animate-pulse flex flex-col"
          >
            <div className="aspect-[16/10] bg-neutral-100" />
            <div className="p-6 space-y-3 flex-1">
              <div className="h-3 w-24 bg-neutral-100 rounded" />
              <div className="h-6 w-4/5 bg-neutral-100 rounded" />
              <div className="h-3 w-full bg-neutral-100 rounded" />
              <div className="h-3 w-2/3 bg-neutral-100 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Only show empty state when there are truly zero published articles in the database
  if (items.length === 0 && totalItems === 0) {
    return (
      <div className="bg-white rounded-2xl border border-neutral-200/90 p-14 text-center max-w-xl mx-auto space-y-4">
        <h2 className="text-xl font-serif text-[#172B15]">
          No Publications Available
        </h2>
        <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
          There are no published news articles at this moment. Please check back
          shortly or browse our formulations.
        </p>
        <div className="pt-2">
          <Link
            href="/shop"
            className="inline-block px-6 py-2.5 rounded-xl bg-[#172B15] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#2D5A1E] transition-colors"
          >
            Explore Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Strict 3-Column x 3-Row Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
        {items.map((item) => {
          const cover = resolveNewsCoverImage(item);
          const displayDate = item.published_at || item.created_at;

          return (
            <article
              key={item.public_id}
              className="h-full bg-white rounded-2xl border border-neutral-200/90 shadow-xs hover:shadow-md transition-shadow duration-200 overflow-hidden flex flex-col justify-between group"
            >
              {/* Top Media + Copy */}
              <div className="flex flex-col flex-1">
                <Link
                  href={`/news/${item.slug}`}
                  className="block w-full aspect-[16/10] bg-[#FAFAF7] border-b border-neutral-100 overflow-hidden shrink-0"
                >
                  {cover ? (
                    <img
                      src={cover.image_url}
                      alt={cover.alt_text || item.title}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#172B15]/[0.03] text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">
                      EnergyMax Group
                    </div>
                  )}
                </Link>

                <div className="p-6 flex-1 flex flex-col space-y-3">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-neutral-400">
                    <time dateTime={displayDate}>
                      {new Date(displayDate).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </time>
                    {item.is_featured && (
                      <span className="font-sans px-2 py-0.5 rounded bg-[#F2F8ED] border border-[#2D5A1E]/20 text-[9px] font-bold uppercase tracking-wider text-[#2D5A1E]">
                        Featured
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg sm:text-xl font-serif font-normal text-[#172B15] leading-snug line-clamp-2 min-h-[3.25rem]">
                    <Link
                      href={`/news/${item.slug}`}
                      className="hover:text-[#2D5A1E] transition-colors"
                    >
                      {item.title}
                    </Link>
                  </h3>

                  <p className="text-xs text-neutral-600 leading-relaxed line-clamp-3">
                    {item.summary || item.content}
                  </p>
                </div>
              </div>

              {/* Pinned Card Footer */}
              <div className="px-6 py-4 bg-[#FAFAF7] border-t border-neutral-100 shrink-0">
                <Link
                  href={`/news/${item.slug}`}
                  className="inline-flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-[#172B15] hover:text-[#2D5A1E] transition-colors"
                >
                  <span>Read Article</span>
                  <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {/* Page-by-Page Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-6 border-t border-neutral-200/80 text-xs">
          <span className="text-neutral-500">
            Page <strong className="text-[#172B15]">{page}</strong> of{" "}
            <strong className="text-[#172B15]">{totalPages}</strong> ({totalItems}{" "}
            publications)
          </span>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              className="inline-flex items-center space-x-1 px-4 py-2 rounded-xl bg-white border border-neutral-200 text-xs font-bold uppercase tracking-wider text-[#172B15] disabled:opacity-40 hover:border-[#2D5A1E] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className="inline-flex items-center space-x-1 px-4 py-2 rounded-xl bg-white border border-neutral-200 text-xs font-bold uppercase tracking-wider text-[#172B15] disabled:opacity-40 hover:border-[#2D5A1E] transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}