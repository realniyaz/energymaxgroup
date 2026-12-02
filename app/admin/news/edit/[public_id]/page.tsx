"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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
  ExternalLink,
} from "lucide-react";
import {
  NewsItem,
  NewsImageItem,
  NewsStatus,
  getAdminNewsById,
  updateAdminNews,
  slugifyNewsTitle,
} from "@/lib/services/newsService";
import NewsGalleryManager from "@/app/components/admin/news/NewsGalleryManager";

export default function EditNewsPage() {
  const params = useParams();
  const router = useRouter();
  const publicId = params?.public_id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<NewsStatus>("draft");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [images, setImages] = useState<NewsImageItem[]>([]);

  useEffect(() => {
    if (!publicId) return;
    let isMounted = true;
    setLoading(true);
    setError(null);

    getAdminNewsById(publicId)
      .then((article: NewsItem) => {
        if (!isMounted) return;
        setTitle(article.title || "");
        setSlug(article.slug || "");
        setSummary(article.summary || "");
        setContent(article.content || "");
        setStatus((article.status as NewsStatus) || "draft");
        setIsFeatured(Boolean(article.is_featured));
        setIsActive(article.is_active !== false);
        setSeoTitle(article.seo_title || "");
        setSeoDescription(article.seo_description || "");
        setImages(Array.isArray(article.images) ? article.images : []);
      })
      .catch((err: any) => {
        if (!isMounted) return;
        const detail = err?.response?.data?.detail;
        setError(
          typeof detail === "string"
            ? detail
            : "Unable to retrieve article details."
        );
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [publicId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!publicId) return;

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const updated = await updateAdminNews(publicId, {
        title: title.trim(),
        slug: slugifyNewsTitle(slug || title),
        summary: summary.trim() || null,
        content: content.trim(),
        status,
        is_featured: isFeatured,
        is_active: isActive,
        seo_title: seoTitle.trim() || null,
        seo_description: seoDescription.trim() || null,
      });

      setSlug(updated.slug);
      setSuccess("Article updated successfully!");
      setTimeout(() => {
        router.push("/admin/news");
        router.refresh();
      }, 900);
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
          ? detail.map((d: any) => d.msg).join(", ")
          : "Failed to save article updates."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4">
        <Loader2 className="w-8 h-8 text-[#2D5A1E] animate-spin" />
        <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
          Loading Article &amp; Media Assets...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 pb-20">
      {/* Header Bar */}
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
              Edit Publication
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-light text-[#172B15] tracking-tight">
            Edit:{" "}
            <span className="font-serif italic text-[#639E1F]">
              {title || "Untitled Article"}
            </span>
          </h1>
        </div>

        <div className="flex items-center space-x-3">
          {status === "published" && isActive && slug && (
            <Link
              href={`/news/${slug}`}
              target="_blank"
              className="px-4 py-2.5 rounded-xl bg-white border border-[#2D5A1E]/20 text-[#2D5A1E] text-xs font-bold uppercase tracking-wider hover:bg-[#F2F8ED] transition-all flex items-center space-x-2 shadow-sm"
            >
              <span>View Live</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}

          <Link
            href="/admin/news"
            className="px-4 py-2.5 rounded-xl bg-neutral-100 text-neutral-700 text-xs font-bold uppercase tracking-wider hover:bg-neutral-200 transition-all"
          >
            Back to List
          </Link>
        </div>
      </div>

      {success && (
        <div className="p-4 rounded-2xl bg-[#8CC63F]/20 border border-[#8CC63F]/40 text-[#172B15] flex items-center space-x-3">
          <CheckCircle2 className="w-5 h-5 text-[#2D5A1E]" />
          <span className="text-xs font-bold uppercase tracking-wider">
            {success}
          </span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <span className="text-xs font-medium">{error}</span>
        </div>
      )}

      {/* Live Cloudinary Media Gallery */}
      <NewsGalleryManager
        mode="live"
        newsPublicId={publicId}
        articleTitle={title}
        images={images}
        onImagesChange={setImages}
      />

      {/* Article Edit Form */}
      <form onSubmit={handleSave} className="space-y-8">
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
                onChange={(e) => setTitle(e.target.value)}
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
                onChange={(e) => setSlug(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs font-mono text-[#172B15] focus:outline-none focus:border-[#639E1F]"
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                Executive Summary
              </label>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Short card excerpt displayed on /news..."
                className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15] focus:outline-none focus:border-[#639E1F]"
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                Full Article Body *
              </label>
              <textarea
                rows={12}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15] leading-relaxed focus:outline-none focus:border-[#639E1F]"
              />
            </div>
          </div>
        </div>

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
                className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15] focus:outline-none focus:border-[#639E1F]"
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
                className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15] focus:outline-none focus:border-[#639E1F]"
              />
            </div>
          </div>
        </div>

        {/* Publication Settings */}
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
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs font-semibold text-[#172B15] focus:outline-none focus:border-[#639E1F]"
              >
                <option value="published">Published (Live)</option>
                <option value="draft">Draft (Hidden)</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 rounded text-[#2D5A1E]"
                />
                <span className="text-xs font-bold uppercase tracking-wider text-[#172B15]">
                  Featured Story
                </span>
              </label>

              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded text-[#2D5A1E]"
                />
                <span className="text-xs font-bold uppercase tracking-wider text-[#172B15]">
                  Active Record
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Save Footer */}
        <div className="flex items-center justify-end space-x-4">
          <Link
            href="/admin/news"
            className="px-6 py-3.5 rounded-xl bg-neutral-100 text-neutral-600 text-xs font-bold uppercase tracking-widest hover:bg-neutral-200 transition-colors"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3.5 rounded-xl bg-[#2D5A1E] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#234717] transition-all shadow-lg flex items-center space-x-2 disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}