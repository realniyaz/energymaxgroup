"use client";

import React, { useEffect, useState } from "react";
import LuxuryNavbar from "@/app/components/Navbar";
import LuxuryFooter from "@/app/components/LuxuryFooter";
import GalleryHero from "@/app/components/gallery/GalleryHero";
import AlbumCardsGrid, {
  EnrichedPublicAlbum,
} from "@/app/components/gallery/AlbumCardsGrid";
import {
  getPublicGalleryAlbums,
  getPublicGalleryAlbumBySlug,
  resolveAlbumCoverImage,
} from "@/lib/services/galleryService";

export default function PublicGalleryPage() {
  const [albums, setAlbums] = useState<EnrichedPublicAlbum[]>([]);
  const [page, setPage] = useState(1);
  const pageSize = 9; // Strict 3x3 grid per page
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    async function loadGallery() {
      // Fetch pageSize + 1 to detect if a next page exists
      const rawList = await getPublicGalleryAlbums(page, pageSize + 1);
      if (!isMounted) return;

      const hasMore = rawList.length > pageSize;
      const pageItems = rawList.slice(0, pageSize);

      // Enrich each album with its designated cover image & active photo count
      const enriched = await Promise.all(
        pageItems.map(async (album) => {
          const detail = await getPublicGalleryAlbumBySlug(album.slug);
          const activeImages = (detail?.images || []).filter(
            (img) => img.is_active !== false
          );
          const cover = resolveAlbumCoverImage(activeImages);

          return {
            ...album,
            coverUrl: cover?.image_url || null,
            coverAlt: cover?.alt_text || album.title,
            photoCount: activeImages.length,
          };
        })
      );

      if (!isMounted) return;
      setAlbums(enriched);
      setHasNextPage(hasMore);
      setLoading(false);
    }

    loadGallery();

    return () => {
      isMounted = false;
    };
  }, [page]);

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF7] text-[#172B15] font-sans selection:bg-[#8CC63F]/30">
      <LuxuryNavbar />

      <main className="flex-1">
        <GalleryHero />

        <section className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12 sm:py-16">
          <AlbumCardsGrid
            albums={albums}
            loading={loading}
            page={page}
            hasNextPage={hasNextPage}
            onPageChange={handlePageChange}
          />
        </section>
      </main>

      <LuxuryFooter />
    </div>
  );
}