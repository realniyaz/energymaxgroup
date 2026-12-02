"use client";

import React, { useEffect } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { GalleryImageItem } from "@/lib/services/galleryService";

interface Props {
  images: GalleryImageItem[];
  currentIndex: number | null;
  albumTitle: string;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export default function LightboxViewer({
  images,
  currentIndex,
  albumTitle,
  onClose,
  onNavigate,
}: Props) {
  const isOpen =
    currentIndex !== null &&
    currentIndex >= 0 &&
    currentIndex < images.length;

  useEffect(() => {
    if (!isOpen || currentIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && images.length > 1) {
        onNavigate((currentIndex + 1) % images.length);
      }
      if (e.key === "ArrowLeft" && images.length > 1) {
        onNavigate((currentIndex - 1 + images.length) % images.length);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, currentIndex, images.length, onClose, onNavigate]);

  if (!isOpen || currentIndex === null) return null;

  const current = images[currentIndex];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/92 backdrop-blur-xs flex flex-col justify-between p-4 sm:p-8 select-none"
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between text-white max-w-6xl w-full mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-xs font-mono text-neutral-300">
          <span className="text-white font-bold">{currentIndex + 1}</span> /{" "}
          {images.length} — {albumTitle}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Image & Prev/Next Controls */}
      <div
        className="relative flex-1 flex items-center justify-center max-w-6xl w-full mx-auto my-4 min-h-0"
        onClick={(e) => e.stopPropagation()}
      >
        {images.length > 1 && (
          <button
            type="button"
            onClick={() =>
              onNavigate((currentIndex - 1 + images.length) % images.length)
            }
            aria-label="Previous photo"
            className="absolute left-0 sm:left-2 z-10 p-3 rounded-full bg-black/60 hover:bg-black text-white border border-white/15 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <img
          src={current.image_url}
          alt={current.alt_text || albumTitle}
          className="max-h-[75vh] max-w-full object-contain rounded-xl shadow-2xl"
        />

        {images.length > 1 && (
          <button
            type="button"
            onClick={() => onNavigate((currentIndex + 1) % images.length)}
            aria-label="Next photo"
            className="absolute right-0 sm:right-2 z-10 p-3 rounded-full bg-black/60 hover:bg-black text-white border border-white/15 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Bottom Caption */}
      <div
        className="max-w-3xl w-full mx-auto text-center min-h-[2rem]"
        onClick={(e) => e.stopPropagation()}
      >
        {current.caption && (
          <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed">
            {current.caption}
          </p>
        )}
      </div>
    </div>
  );
}