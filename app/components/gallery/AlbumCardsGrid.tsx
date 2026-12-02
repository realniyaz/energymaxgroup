"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { GalleryAlbumItem } from "@/lib/services/galleryService";

export interface EnrichedPublicAlbum extends GalleryAlbumItem {
  coverUrl: string | null;
  coverAlt: string | null;
  photoCount: number;
}

interface Props {
  albums: EnrichedPublicAlbum[];
  loading: boolean;
  page: number;
  hasNextPage: boolean;
  onPageChange: (nextPage: number) => void;
}

export default function AlbumCardsGrid({
  albums,
  loading,
  page,
  hasNextPage,
  onPageChange,
}: Props) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-2xl bg-white border border-neutral-200/80 overflow-hidden animate-pulse flex flex-col"
          >
            <div className="aspect-[16/10] bg-neutral-100" />
            <div className="p-6 space-y-3">
              <div className="h-3 w-24 bg-neutral-100 rounded" />
              <div className="h-6 w-3/4 bg-neutral-100 rounded" />
              <div className="h-3 w-full bg-neutral-100 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (albums.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-neutral-200/90 p-14 text-center max-w-xl mx-auto space-y-4">
        <h2 className="text-xl font-serif text-[#172B15]">
          No Albums Published Yet
        </h2>
        <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
          Our visual archive is currently being curated. Please check back soon
          or explore our product formulations.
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
      {/* Strict 3-Column Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
        {albums.map((album) => {
          const displayDate = album.published_at || album.created_at;

          return (
            <article
              key={album.public_id}
              className="h-full bg-white rounded-2xl border border-neutral-200/90 shadow-xs hover:shadow-md transition-shadow duration-200 overflow-hidden flex flex-col justify-between group"
            >
              {/* Top Cover & Info */}
              <div className="flex flex-col flex-1">
                <Link
                  href={`/gallery/${album.slug}`}
                  className="relative block w-full aspect-[16/10] bg-[#FAFAF7] border-b border-neutral-100 overflow-hidden shrink-0"
                >
                  {album.coverUrl ? (
                    <img
                      src={album.coverUrl}
                      alt={album.coverAlt || album.title}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#172B15]/[0.03] text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">
                      EnergyMax Archive
                    </div>
                  )}

                  {/* Photo Count Pill */}
                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-[#172B15]/85 text-white text-[10px] font-mono tracking-wider backdrop-blur-xs">
                    {album.photoCount}{" "}
                    {album.photoCount === 1 ? "Photo" : "Photos"}
                  </span>
                </Link>

                <div className="p-6 flex-1 flex flex-col space-y-3">
                  <time
                    dateTime={displayDate}
                    className="text-[11px] font-mono text-neutral-400"
                  >
                    {new Date(displayDate).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </time>

                  <h2 className="text-lg sm:text-xl font-serif font-normal text-[#172B15] leading-snug line-clamp-2">
                    <Link
                      href={`/gallery/${album.slug}`}
                      className="hover:text-[#2D5A1E] transition-colors"
                    >
                      {album.title}
                    </Link>
                  </h2>

                  {album.description && (
                    <p className="text-xs text-neutral-600 leading-relaxed line-clamp-2">
                      {album.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-6 py-4 bg-[#FAFAF7] border-t border-neutral-100 shrink-0">
                <Link
                  href={`/gallery/${album.slug}`}
                  className="inline-flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-[#172B15] hover:text-[#2D5A1E] transition-colors"
                >
                  <span>Open Album</span>
                  <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {/* Pagination Controls */}
      {(page > 1 || hasNextPage) && (
        <div className="flex items-center justify-end space-x-3 pt-6 border-t border-neutral-200/80 text-xs">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="inline-flex items-center space-x-1 px-4 py-2 rounded-xl bg-white border border-neutral-200 text-xs font-bold uppercase tracking-wider text-[#172B15] disabled:opacity-40 hover:border-[#2D5A1E] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <span className="font-mono text-neutral-500 px-2">Page {page}</span>

          <button
            type="button"
            disabled={!hasNextPage}
            onClick={() => onPageChange(page + 1)}
            className="inline-flex items-center space-x-1 px-4 py-2 rounded-xl bg-white border border-neutral-200 text-xs font-bold uppercase tracking-wider text-[#172B15] disabled:opacity-40 hover:border-[#2D5A1E] transition-colors cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}