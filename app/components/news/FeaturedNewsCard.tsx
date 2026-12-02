"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  NewsItem,
  resolveNewsCoverImage,
} from "@/lib/services/newsService";

interface Props {
  article: NewsItem;
}

export default function FeaturedNewsCard({ article }: Props) {
  const cover = resolveNewsCoverImage(article);
  const displayDate = article.published_at || article.created_at;

  return (
    <article className="bg-white rounded-3xl border border-[#2D5A1E]/15 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      {/* Left Cover Image */}
      <div className="lg:col-span-6 relative bg-[#FAFAF7] aspect-[16/10] lg:aspect-auto lg:min-h-[340px] border-b lg:border-b-0 lg:border-r border-neutral-100 overflow-hidden">
        {cover ? (
          <img
            src={cover.image_url}
            alt={cover.alt_text || article.title}
            loading="eager"
            className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#172B15]/5 text-xs font-bold uppercase tracking-widest text-neutral-400">
            EnergyMax Editorial
          </div>
        )}
      </div>

      {/* Right Editorial Copy */}
      <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-block px-3 py-1 rounded-md bg-[#F2F8ED] border border-[#2D5A1E]/20 text-[10px] font-bold uppercase tracking-widest text-[#2D5A1E]">
              Featured Story
            </span>

            <time
              dateTime={displayDate}
              className="text-xs font-mono text-neutral-400"
            >
              {new Date(displayDate).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </time>
          </div>

          <h2 className="text-2xl sm:text-3xl font-serif font-normal text-[#172B15] leading-snug">
            <Link
              href={`/news/${article.slug}`}
              className="hover:text-[#2D5A1E] transition-colors"
            >
              {article.title}
            </Link>
          </h2>

          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed line-clamp-3">
            {article.summary || article.content}
          </p>
        </div>

        <div className="pt-2">
          <Link
            href={`/news/${article.slug}`}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-[#172B15] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#2D5A1E] transition-colors group"
          >
            <span>Read Full Article</span>
            <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </article>
  );
}