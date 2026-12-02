"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Newspaper,
  Plus,
  RefreshCw,
  Search,
  Edit3,
  Trash2,
  Loader2,
  AlertTriangle,
  Star,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  FileText,
  Archive,
} from "lucide-react";
import {
  NewsItem,
  NewsStatus,
  getAdminNewsList,
  updateAdminNews,
  deleteAdminNews,
  resolveNewsCoverImage,
} from "@/lib/services/newsService";
import NewsStatusBadge from "@/app/components/admin/news/NewsStatusBadge";

type StatusTab = "ALL" | NewsStatus;

export default function AdminNewsPage() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const [statusTab, setStatusTab] = useState<StatusTab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchNews = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminNewsList({
        page,
        page_size: pageSize,
        status: statusTab === "ALL" ? undefined : statusTab,
      });
      setItems(data.items);
      setTotal(data.total);
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : "Failed to synchronize news articles."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, [page, statusTab]);

  const handleToggleFeatured = async (item: NewsItem) => {
    try {
      setBusyId(item.public_id);
      const updated = await updateAdminNews(item.public_id, {
        is_featured: !item.is_featured,
      });
      setItems((prev) =>
        prev.map((n) => (n.public_id === updated.public_id ? updated : n))
      );
    } catch (err: any) {
      alert(err?.response?.data?.detail || "Could not update featured state.");
    } finally {
      setBusyId(null);
    }
  };

  const handleArchiveArticle = async (item: NewsItem) => {
    if (!confirm(`Archive "${item.title}"? It will be hidden from the public newsroom.`)) {
      return;
    }
    try {
      setBusyId(item.public_id);
      await deleteAdminNews(item.public_id);
      fetchNews();
    } catch (err: any) {
      alert(err?.response?.data?.detail || "Failed to archive article.");
    } finally {
      setBusyId(null);
    }
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.slug.toLowerCase().includes(q) ||
        (n.summary || "").toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

  const publishedCount = items.filter((n) => n.status === "published").length;
  const draftCount = items.filter((n) => n.status === "draft").length;
  const featuredCount = items.filter((n) => n.is_featured).length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="w-full space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#2D5A1E]/15">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Link
              href="/admin/dashboard"
              className="text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-[#2D5A1E] flex items-center space-x-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </Link>
            <span className="text-neutral-300">/</span>
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#639E1F]">
              Corporate Editorial
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-light text-[#172B15] tracking-tight">
            News &amp; <span className="font-serif italic text-[#639E1F]">Publications</span>
          </h1>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchNews}
            className="px-4 py-2.5 rounded-xl bg-white border border-[#2D5A1E]/20 text-[#2D5A1E] text-xs font-bold uppercase tracking-wider hover:bg-[#F2F8ED] transition-all flex items-center space-x-2 shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Sync</span>
          </button>

          <Link
            href="/admin/news/create"
            className="px-5 py-2.5 rounded-xl bg-[#2D5A1E] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#234717] transition-all flex items-center space-x-2 shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Write Article</span>
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#2D5A1E]/15 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 block">
              Total Articles
            </span>
            <p className="text-2xl font-light text-[#172B15] pt-1">{total}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#8CC63F]/15 text-[#2D5A1E] flex items-center justify-center">
            <Newspaper className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#2D5A1E]/15 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 block">
              Published (Page)
            </span>
            <p className="text-2xl font-light text-[#2D5A1E] pt-1">{publishedCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#8CC63F]/20 text-[#2D5A1E] flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#2D5A1E]/15 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 block">
              Drafts (Page)
            </span>
            <p className="text-2xl font-light text-amber-700 pt-1">{draftCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#2D5A1E]/15 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 block">
              Featured Spotlights
            </span>
            <p className="text-2xl font-light text-[#172B15] pt-1">{featuredCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-neutral-100 text-neutral-700 flex items-center justify-center">
            <Star className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-2xl border border-[#2D5A1E]/15 p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, slug, or summary..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15] focus:outline-none focus:border-[#639E1F]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["ALL", "published", "draft", "archived"] as StatusTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setStatusTab(tab);
                setPage(1);
              }}
              className={`px-3.5 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all ${
                statusTab === tab
                  ? "bg-[#2D5A1E] text-white shadow-sm"
                  : "bg-[#FAFAF7] text-neutral-600 border border-neutral-200 hover:border-[#639E1F]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Error Banner */}
      {error && !loading && (
        <div className="p-5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Articles Table */}
      <div className="bg-white rounded-3xl border border-[#2D5A1E]/15 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-7 h-7 text-[#2D5A1E] animate-spin" />
            <span className="text-xs font-bold uppercase tracking-widest text-neutral-400">
              Loading Editorial Roster...
            </span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <Newspaper className="w-8 h-8 text-neutral-300 mx-auto" />
            <p className="text-xs font-medium text-neutral-500">
              No articles match this filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#172B15] min-w-[860px]">
              <thead className="bg-[#FAFAF7] border-b border-neutral-200/80 text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                <tr>
                  <th className="py-3.5 px-6">Article</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-center">Featured</th>
                  <th className="py-3.5 px-4">Published Date</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredItems.map((item) => {
                  const cover = resolveNewsCoverImage(item);

                  return (
                    <tr
                      key={item.public_id}
                      className="hover:bg-[#F2F8ED]/30 transition-colors"
                    >
                      {/* Thumbnail + Title + Slug */}
                      <td className="py-4 px-6 max-w-md">
                        <div className="flex items-center space-x-3.5">
                          <div className="w-12 h-12 rounded-xl bg-[#FAFAF7] border border-neutral-200 overflow-hidden shrink-0 flex items-center justify-center">
                            {cover ? (
                              <img
                                src={cover.image_url}
                                alt={cover.alt_text || item.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Newspaper className="w-5 h-5 text-neutral-300" />
                            )}
                          </div>
                          <div className="min-w-0 space-y-0.5">
                            <div className="font-semibold text-[#172B15] text-sm truncate">
                              {item.title}
                            </div>
                            <div className="font-mono text-[11px] text-neutral-400 truncate">
                              /news/{item.slug}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4 align-middle">
                        <NewsStatusBadge status={item.status} />
                      </td>

                      {/* Featured Toggle */}
                      <td className="py-4 px-4 text-center align-middle">
                        <button
                          type="button"
                          disabled={busyId === item.public_id}
                          onClick={() => handleToggleFeatured(item)}
                          title={
                            item.is_featured
                              ? "Remove from featured spotlight"
                              : "Promote to featured spotlight"
                          }
                          className={`p-2 rounded-xl border transition-all ${
                            item.is_featured
                              ? "bg-amber-50 border-amber-300 text-amber-600"
                              : "bg-neutral-50 border-neutral-200 text-neutral-300 hover:text-neutral-500"
                          }`}
                        >
                          <Star
                            className={`w-4 h-4 ${
                              item.is_featured ? "fill-current" : ""
                            }`}
                          />
                        </button>
                      </td>

                      {/* Published At */}
                      <td className="py-4 px-4 align-middle font-mono text-[11px] text-neutral-500">
                        {item.published_at
                          ? new Date(item.published_at).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "Unpublished"}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right align-middle space-x-1.5 whitespace-nowrap">
                        {item.status === "published" && item.is_active && (
                          <Link
                            href={`/news/${item.slug}`}
                            target="_blank"
                            className="inline-flex items-center justify-center p-2 rounded-xl bg-[#FAFAF7] border border-neutral-200 text-neutral-600 hover:text-[#2D5A1E] hover:border-[#2D5A1E]"
                            title="View Live Article"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        )}

                        <Link
                          href={`/admin/news/edit/${item.public_id}`}
                          className="inline-flex items-center justify-center p-2 rounded-xl bg-[#FAFAF7] border border-neutral-200 text-neutral-700 hover:border-[#2D5A1E] hover:text-[#2D5A1E]"
                          title="Edit Article & Media"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </Link>

                        {item.status !== "archived" && (
                          <button
                            type="button"
                            disabled={busyId === item.public_id}
                            onClick={() => handleArchiveArticle(item)}
                            className="inline-flex items-center justify-center p-2 rounded-xl bg-red-50/70 border border-red-100 text-red-600 hover:bg-red-100"
                            title="Archive Article"
                          >
                            <Archive className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-neutral-100 text-xs">
            <span className="text-neutral-500">
              Page {page} of {totalPages} ({total} articles)
            </span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="p-2 rounded-xl border border-neutral-200 disabled:opacity-40 hover:bg-neutral-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="p-2 rounded-xl border border-neutral-200 disabled:opacity-40 hover:bg-neutral-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}