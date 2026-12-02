"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle2,
  FileText,
  Globe,
  Sliders,
} from "lucide-react";
import {
  NewsStatus,
  createAdminNews,
  uploadAdminNewsImage,
  slugifyNewsTitle,
} from "@/lib/services/newsService";
import NewsGalleryManager, {
  QueuedNewsImage,
} from "@/app/components/admin/news/NewsGalleryManager";

export default function CreateNewsPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<NewsStatus>("published");
  const [isFeatured, setIsFeatured] = useState(false);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [queuedImages, setQueuedImages] = useState<QueuedNewsImage[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugManuallyEdited) {
      setSlug(slugifyNewsTitle(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const created = await createAdminNews({
        title: title.trim(),
        slug: slug.trim() || slugifyNewsTitle(title),
        summary: summary.trim() || null,
        content: content.trim(),
        status,
        is_featured: isFeatured,
        seo_title: seoTitle.trim() || null,
        seo_description: seoDescription.trim() || null,
      });

      // Upload queued images sequentially to preserve display_order and cover flag
      if (queuedImages.length > 0 && created.public_id) {
        for (let idx = 0; idx < queuedImages.length; idx++) {
          const img = queuedImages[idx];
          await uploadAdminNewsImage(created.public_id, img.file, {
            alt_text: img.altText || created.title,
            display_order: idx,
            is_cover: img.isCover,
          });
        }
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/admin/news");
        router.refresh();
      }, 1000);
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
          ? detail.map((d: any) => d.msg).join(", ")
          : err?.message || "Failed to publish article."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#2D5A1E]/15">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Link
              href="/admin/news"
              className="text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-[#2D5A1E] flex items-center space-x-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Newsroom</span>
            </Link>
            <span className="text-neutral-300">/</span>
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#639E1F]">
              New Publication
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-light text-[#172B15] tracking-tight">
            Compose <span className="font-serif italic text-[#639E1F]">News Article</span>
          </h1>
        </div>
      </div>

      {success && (
        <div className="p-4 rounded-2xl bg-[#8CC63F]/20 border border-[#8CC63F]/40 text-[#172B15] flex items-center space-x-3">
          <CheckCircle2 className="w-5 h-5 text-[#2D5A1E]" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Article &amp; media saved! Returning to newsroom...
          </span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <span className="text-xs font-medium">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Editorial Content */}
        <div className="bg-white rounded-3xl border border-[#2D5A1E]/15 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center space-x-2 pb-4 border-b border-neutral-100 text-[#2D5A1E]">
            <FileText className="w-4 h-4" />
            <h3 className="text-xs font-bold uppercase tracking-widest">
              Headline &amp; Editorial Copy
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                Article Headline *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={255}
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g., EnergyMax Launches Next-Generation Synbiotic Clinical Trial"
                className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15] font-medium focus:outline-none focus:border-[#639E1F]"
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                URL Slug *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={255}
                value={slug}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  setSlug(e.target.value);
                }}
                placeholder="energymax-synbiotic-clinical-trial"
                className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs font-mono text-[#172B15] focus:outline-none focus:border-[#639E1F]"
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                Executive Summary (Card Excerpt)
              </label>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Brief 1–2 sentence overview displayed on newsroom cards..."
                className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15] focus:outline-none focus:border-[#639E1F]"
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                Full Article Body *
              </label>
              <textarea
                rows={10}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write the full press release or editorial article..."
                className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15] leading-relaxed focus:outline-none focus:border-[#639E1F]"
              />
            </div>
          </div>
        </div>

        {/* Queued Cloudinary Media Gallery */}
        <NewsGalleryManager
          mode="queue"
          queuedImages={queuedImages}
          onQueueChange={setQueuedImages}
        />

        {/* SEO Metadata */}
        <div className="bg-white rounded-3xl border border-[#2D5A1E]/15 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center space-x-2 pb-4 border-b border-neutral-100 text-[#2D5A1E]">
            <Globe className="w-4 h-4" />
            <h3 className="text-xs font-bold uppercase tracking-widest">
              Search Engine Metadata (SEO)
            </h3>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                SEO Meta Title
              </label>
              <input
                type="text"
                maxLength={255}
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Custom browser & search engine title"
                className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                SEO Meta Description
              </label>
              <textarea
                rows={2}
                maxLength={500}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Search snippet summary (recommended under 160 characters)"
                className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15]"
              />
            </div>
          </div>
        </div>

        {/* Publication Controls */}
        <div className="bg-white rounded-3xl border border-[#2D5A1E]/15 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center space-x-2 pb-4 border-b border-neutral-100 text-[#2D5A1E]">
            <Sliders className="w-4 h-4" />
            <h3 className="text-xs font-bold uppercase tracking-widest">
              Publication Settings
            </h3>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1.5 w-full sm:w-64">
              <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                Publication Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as NewsStatus)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs font-semibold text-[#172B15]"
              >
                <option value="published">Published (Live Immediately)</option>
                <option value="draft">Draft (Internal Review)</option>
              </select>
            </div>

            <label className="flex items-center space-x-3 cursor-pointer pt-4 sm:pt-0">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 rounded text-[#2D5A1E]"
              />
              <span className="text-xs font-bold uppercase tracking-wider text-[#172B15]">
                Feature as Spotlight Story
              </span>
            </label>
          </div>
        </div>

        {/* Submit Footer */}
        <div className="flex items-center justify-end space-x-4">
          <Link
            href="/admin/news"
            className="px-6 py-3.5 rounded-xl bg-neutral-100 text-neutral-600 text-xs font-bold uppercase tracking-widest hover:bg-neutral-200"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3.5 rounded-xl bg-[#2D5A1E] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#234717] transition-all shadow-lg flex items-center space-x-2 disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Publishing...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save &amp; Publish</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}