"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import LuxuryNavbar from "@/app/components/Navbar";
import LuxuryFooter from "@/app/components/LuxuryFooter";
import LightboxViewer from "@/app/components/gallery/LightBoxViewer";
import {
  GalleryAlbumDetail,
  getPublicGalleryAlbumBySlug,
} from "@/lib/services/galleryService";

export default function PublicGalleryAlbumPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [album, setAlbum] = useState<GalleryAlbumDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!slug) return;
    let isMounted = true;
    setLoading(true);

    getPublicGalleryAlbumBySlug(slug)
      .then((data) => {
        if (!isMounted) return;
        setAlbum(data);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const activeImages = (album?.images || []).filter(
    (img) => img.is_active !== false
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF7] text-[#172B15] font-sans selection:bg-[#8CC63F]/30">
      <LuxuryNavbar />

      <main className="flex-1 py-10 sm:py-16 px-6 sm:px-8 lg:px-12">
        {loading ? (
          <div className="max-w-7xl mx-auto space-y-8 animate-pulse">
            <div className="h-4 w-32 bg-neutral-200 rounded" />
            <div className="h-10 w-1/2 bg-neutral-200 rounded" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[4/3] bg-neutral-200 rounded-2xl"
                />
              ))}
            </div>
          </div>
        ) : !album ? (
          <div className="max-w-xl mx-auto bg-white rounded-3xl border border-neutral-200 p-12 text-center space-y-4 my-12">
            <h1 className="text-2xl font-serif text-[#172B15]">
              Album Not Found
            </h1>
            <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
              This gallery album may have been moved or is no longer published.
            </p>
            <div className="pt-2">
              <Link
                href="/gallery"
                className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-[#172B15] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#2D5A1E] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Gallery</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto space-y-10">
            {/* Back Link & Header */}
            <div className="space-y-4 border-b border-neutral-200/80 pb-8">
              <Link
                href="/gallery"
                className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-[#172B15] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Albums</span>
              </Link>

              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-2 max-w-3xl">
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-normal text-[#172B15] leading-tight">
                    {album.title}
                  </h1>
                  {album.description && (
                    <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                      {album.description}
                    </p>
                  )}
                </div>

                <div className="text-xs font-mono text-neutral-500 shrink-0">
                  {activeImages.length}{" "}
                  {activeImages.length === 1 ? "Photograph" : "Photographs"}
                </div>
              </div>
            </div>

            {/* Photo Grid */}
            {activeImages.length === 0 ? (
              <div className="bg-white rounded-2xl border border-neutral-200 p-14 text-center text-xs text-neutral-500">
                No active photographs in this album yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {activeImages.map((img, idx) => (
                  <figure
                    key={img.public_id}
                    onClick={() => setLightboxIndex(idx)}
                    className="bg-white rounded-2xl border border-neutral-200/90 overflow-hidden shadow-xs hover:shadow-md transition-shadow cursor-pointer group flex flex-col"
                  >
                    <div className="aspect-[4/3] bg-[#FAFAF7] overflow-hidden">
                      <img
                        src={img.image_url}
                        alt={img.alt_text || album.title}
                        loading="lazy"
                        className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                      />
                    </div>
                    {img.caption && (
                      <figcaption className="px-5 py-3.5 text-xs text-neutral-600 border-t border-neutral-100 line-clamp-2">
                        {img.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <LuxuryFooter />

      {/* Full-Screen Keyboard Lightbox */}
      <LightboxViewer
        images={activeImages}
        currentIndex={lightboxIndex}
        albumTitle={album?.title || ""}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </div>
  );
}