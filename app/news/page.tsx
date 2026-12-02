"use client";

import React, { useEffect, useState } from "react";
import LuxuryNavbar from "@/app/components/Navbar";
import LuxuryFooter from "@/app/components/LuxuryFooter";
import NewsHero from "@/app/components/news/NewsHero";
import NewsCardsGrid from "@/app/components/news/NewsCardsGrid";
import {
  NewsItem,
  getPublicNewsList,
} from "@/lib/services/newsService";

export default function PublicNewsPage() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 9; // Strict 3 columns x 3 rows per page
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    getPublicNewsList(page, pageSize)
      .then((res) => {
        if (!isMounted) return;
        setItems(res.items);
        setTotal(res.total);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [page]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF7] text-[#172B15] font-sans selection:bg-[#8CC63F]/30">
      <LuxuryNavbar />

      <main className="flex-1">
        <NewsHero />

        <section className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12 sm:py-16">
          <NewsCardsGrid
            items={items}
            totalItems={total}
            loading={loading}
            page={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </section>
      </main>

      <LuxuryFooter />
    </div>
  );
}