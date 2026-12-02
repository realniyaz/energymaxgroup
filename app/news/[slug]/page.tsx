"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import LuxuryNavbar from "@/app/components/Navbar";
import LuxuryFooter from "@/app/components/LuxuryFooter";
import {
  NewsItem,
  NewsImageItem,
  getPublicNewsBySlug,
  resolveNewsCoverImage,
} from "@/lib/services/newsService";

export default function NewsDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [article, setArticle] = useState<NewsItem | null>(null);
  const [selectedImage, setSelectedImage] = useState<NewsImageItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    let isMounted = true;
    setLoading(true);

    getPublicNewsBySlug(slug)
      .then((data) => {
        if (!isMounted) return;
        setArticle(data);
        if (data) {
          setSelectedImage(resolveNewsCoverImage(data));
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const activeImages = (article?.images || []).filter(
    (img) => img.is_active !== false
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF7] text-[#172B15] font-sans selection:bg-[#8CC63F]/30">
      <LuxuryNavbar />

      <main className="flex-1 py-10 sm:py-16 px-6 sm:px-8 lg:px-12">
        {loading ? (
          <div className="max-w-3xl mx-auto space-y-6 animate-pulse">
            <div className="h-4 w-32 bg-neutral-200 rounded" />
            <div className="h-10 w-4/5 bg-neutral-200 rounded" />
            <div className="aspect-[16/9] bg-neutral-200 rounded-3xl" />
            <div className="space-y-3 pt-4">
              <div className="h-4 w-full bg-neutral-200 rounded" />
              <div className="h-4 w-full bg-neutral-200 rounded" />
              <div className="h-4 w-3/4 bg-neutral-200 rounded" />
            </div>
          </div>
        ) : !article ? (
          <div className="max-w-xl mx-auto bg-white rounded-3xl border border-neutral-200 p-12 text-center space-y-4 my-12">
            <h1 className="text-2xl font-serif text-[#172B15]">
              Article Not Found
            </h1>
            <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
              This publication may have been moved or is no longer active.
            </p>
            <div className="pt-2">
              <Link
                href="/news"
                className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-[#172B15] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#2D5A1E] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Newsroom</span>
              </Link>
            </div>
          </div>
        ) : (
          <article className="max-w-4xl mx-auto space-y-8">
            {/* Back Link */}
            <div>
              <Link
                href="/news"
                className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-[#172B15] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Publications</span>
              </Link>
            </div>

            {/* Article Header */}
            <header className="space-y-4 border-b border-neutral-200/80 pb-8">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                {article.is_featured && (
                  <span className="px-3 py-1 rounded-md bg-[#F2F8ED] border border-[#2D5A1E]/20 text-[10px] font-bold uppercase tracking-widest text-[#2D5A1E]">
                    Featured Publication
                  </span>
                )}
                <time
                  dateTime={article.published_at || article.created_at}
                  className="font-mono text-neutral-500"
                >
                  Published{" "}
                  {new Date(
                    article.published_at || article.created_at
                  ).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </time>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-normal text-[#172B15] leading-[1.18]">
                {article.title}
              </h1>

              {article.summary && (
                <p className="text-sm sm:text-base text-neutral-600 leading-relaxed pt-1">
                  {article.summary}
                </p>
              )}
            </header>

            {/* Primary Visual & Thumbnail Switcher */}
            {selectedImage && (
              <div className="space-y-3">
                <div className="w-full aspect-[16/9] rounded-3xl overflow-hidden bg-white border border-neutral-200/90 shadow-sm">
                  <img
                    src={selectedImage.image_url}
                    alt={selectedImage.alt_text || article.title}
                    className="w-full h-full object-cover object-center"
                  />
                </div>

                {selectedImage.alt_text && (
                  <p className="text-xs text-neutral-400 italic px-1">
                    {selectedImage.alt_text}
                  </p>
                )}

                {activeImages.length > 1 && (
                  <div className="flex items-center gap-3 pt-1 overflow-x-auto pb-1">
                    {activeImages.map((img) => {
                      const isSelected =
                        img.public_id === selectedImage.public_id;
                      return (
                        <button
                          key={img.public_id}
                          type="button"
                          onClick={() => setSelectedImage(img)}
                          className={`w-20 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                            isSelected
                              ? "border-[#2D5A1E] ring-2 ring-[#8CC63F]/30"
                              : "border-transparent opacity-65 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={img.image_url}
                            alt={img.alt_text || "Gallery thumbnail"}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Editorial Body */}
            <div className="bg-white rounded-3xl border border-neutral-200/80 p-7 sm:p-12 shadow-xs">
              <div className="prose prose-neutral max-w-none text-sm sm:text-base text-neutral-700 leading-[1.85] space-y-5 whitespace-pre-line">
                {article.content}
              </div>
            </div>

            {/* Bottom Navigation */}
            <div className="pt-6 border-t border-neutral-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
              <Link
                href="/news"
                className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-neutral-600 hover:text-[#172B15]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to All News</span>
              </Link>

              <Link
                href="/shop"
                className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-[#172B15] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#2D5A1E] transition-colors"
              >
                <span>Explore EnergyMax Formulations</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </article>
        )}
      </main>

      <LuxuryFooter />
    </div>
  );
}