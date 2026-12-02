"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Images,
  Plus,
  RefreshCw,
  Search,
  Edit3,
  Loader2,
  AlertTriangle,
  ExternalLink,
  CheckCircle2,
  EyeOff,
  FolderOpen,
} from "lucide-react";
import {
  GalleryAlbumItem,
  getAdminGalleryAlbums,
  updateAdminGalleryAlbum,
} from "@/lib/services/galleryService";
import AlbumFormModal from "@/app/components/admin/gallery/AlbumFormModal";

type PublishFilter = "ALL" | "PUBLISHED" | "DRAFT";

export default function AdminGalleryPage() {
  const router = useRouter();

  const [albums, setAlbums] = useState<GalleryAlbumItem[]>([]);
  const [filter, setFilter] = useState<PublishFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState<GalleryAlbumItem | null>(
    null
  );

  const fetchAlbums = async () => {
    setLoading(true);
    setError(null);
    try {
      const isPublishedParam =
        filter === "ALL" ? undefined : filter === "PUBLISHED" ? true : false;

      const list = await getAdminGalleryAlbums({
        page: 1,
        page_size: 100,
        is_published: isPublishedParam,
      });
      setAlbums(list);
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : "Failed to load gallery albums."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlbums();
  }, [filter]);

  const handleTogglePublish = async (album: GalleryAlbumItem) => {
    try {
      setTogglingId(album.public_id);
      const updated = await updateAdminGalleryAlbum(album.public_id, {
        is_published: !album.is_published,
      });
      setAlbums((prev) =>
        prev.map((a) => (a.public_id === updated.public_id ? updated : a))
      );
    } catch (err: any) {
      alert(err?.response?.data?.detail || "Could not update publish status.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleSaved = (saved: GalleryAlbumItem, isEdit: boolean) => {
    if (isEdit) {
      setAlbums((prev) =>
        prev.map((a) => (a.public_id === saved.public_id ? saved : a))
      );
    } else {
      // Redirect straight to the album studio to upload photos
      router.push(`/admin/gallery/${saved.public_id}`);
    }
  };

  const filteredAlbums = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return albums;
    return albums.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        (a.description || "").toLowerCase().includes(q)
    );
  }, [albums, searchQuery]);

  const publishedCount = albums.filter((a) => a.is_published).length;
  const draftCount = albums.filter((a) => !a.is_published).length;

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
              Visual Media Archive
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-light text-[#172B15] tracking-tight">
            Gallery <span className="font-serif italic text-[#639E1F]">Albums</span>
          </h1>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchAlbums}
            className="px-4 py-2.5 rounded-xl bg-white border border-[#2D5A1E]/20 text-[#2D5A1E] text-xs font-bold uppercase tracking-wider hover:bg-[#F2F8ED] transition-all flex items-center space-x-2 shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Sync</span>
          </button>

          <button
            onClick={() => {
              setEditingAlbum(null);
              setModalOpen(true);
            }}
            className="px-5 py-2.5 rounded-xl bg-[#2D5A1E] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#234717] transition-all flex items-center space-x-2 shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>New Album</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#2D5A1E]/15 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 block">
              Total Albums
            </span>
            <p className="text-2xl font-light text-[#172B15] pt-1">
              {albums.length}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#8CC63F]/15 text-[#2D5A1E] flex items-center justify-center">
            <Images className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#2D5A1E]/15 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 block">
              Published on Storefront
            </span>
            <p className="text-2xl font-light text-[#2D5A1E] pt-1">
              {publishedCount}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#8CC63F]/20 text-[#2D5A1E] flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#2D5A1E]/15 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 block">
              Unpublished Drafts
            </span>
            <p className="text-2xl font-light text-amber-700 pt-1">
              {draftCount}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center">
            <EyeOff className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-[#2D5A1E]/15 p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search albums by title, slug, or description..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15] focus:outline-none focus:border-[#639E1F]"
          />
        </div>

        <div className="flex items-center space-x-2">
          {(["ALL", "PUBLISHED", "DRAFT"] as PublishFilter[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all ${
                filter === tab
                  ? "bg-[#2D5A1E] text-white shadow-sm"
                  : "bg-[#FAFAF7] text-neutral-600 border border-neutral-200 hover:border-[#639E1F]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {error && !loading && (
        <div className="p-5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Albums Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3 bg-white rounded-3xl border border-[#2D5A1E]/15">
          <Loader2 className="w-7 h-7 text-[#2D5A1E] animate-spin" />
          <span className="text-xs font-bold uppercase tracking-widest text-neutral-400">
            Loading Gallery Albums...
          </span>
        </div>
      ) : filteredAlbums.length === 0 ? (
        <div className="py-16 text-center space-y-3 bg-white rounded-3xl border border-[#2D5A1E]/15">
          <Images className="w-9 h-9 text-neutral-300 mx-auto" />
          <p className="text-xs font-medium text-neutral-500">
            No gallery albums found. Create your first album to upload photos.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAlbums.map((album) => (
            <div
              key={album.public_id}
              className="bg-white rounded-3xl border border-[#2D5A1E]/15 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={togglingId === album.public_id}
                    onClick={() => handleTogglePublish(album)}
                    className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${
                      album.is_published
                        ? "bg-[#8CC63F]/20 text-[#2D5A1E] border border-[#8CC63F]/40"
                        : "bg-amber-50 text-amber-800 border border-amber-200"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        album.is_published ? "bg-[#2D5A1E]" : "bg-amber-500"
                      }`}
                    />
                    <span>{album.is_published ? "Published" : "Draft"}</span>
                  </button>

                  <span className="font-mono text-[10px] text-neutral-400">
                    {new Date(album.created_at).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-serif font-medium text-[#172B15] leading-snug">
                    {album.title}
                  </h2>
                  <p className="font-mono text-[11px] text-neutral-400 truncate mt-0.5">
                    /gallery/{album.slug}
                  </p>
                </div>

                {album.description && (
                  <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                    {album.description}
                  </p>
                )}
              </div>

              {/* Card Actions */}
              <div className="pt-4 border-t border-neutral-100 flex items-center justify-between gap-2">
                <Link
                  href={`/admin/gallery/${album.public_id}`}
                  className="flex-1 inline-flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-xl bg-[#2D5A1E] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#234717] transition-colors"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Manage Photos</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setEditingAlbum(album);
                    setModalOpen(true);
                  }}
                  className="p-2.5 rounded-xl bg-[#FAFAF7] border border-neutral-200 text-neutral-700 hover:border-[#2D5A1E] hover:text-[#2D5A1E]"
                  title="Edit Album Info"
                >
                  <Edit3 className="w-4 h-4" />
                </button>

                {album.is_published && album.is_active && (
                  <Link
                    href={`/gallery/${album.slug}`}
                    target="_blank"
                    className="p-2.5 rounded-xl bg-[#FAFAF7] border border-neutral-200 text-neutral-600 hover:border-[#2D5A1E] hover:text-[#2D5A1E]"
                    title="View Live Album"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <AlbumFormModal
        isOpen={modalOpen}
        editingAlbum={editingAlbum}
        onClose={() => setModalOpen(false)}
        onSaved={handleSaved}
      />
    </div>
  );
}