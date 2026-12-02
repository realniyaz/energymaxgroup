"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Star,
  Trash2,
  Loader2,
  AlertCircle,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  GalleryAlbumDetail,
  GalleryImageItem,
  getAdminGalleryAlbumDetail,
  updateAdminGalleryAlbum,
  updateAdminGalleryImage,
  setAdminGalleryCoverImage,
  deleteAdminGalleryImage,
} from "@/lib/services/galleryService";
import BulkImageUploader from "@/app/components/admin/gallery/BulkImageUploader";

export default function AdminAlbumStudioPage() {
  const params = useParams();
  const publicId = params?.public_id as string;

  const [album, setAlbum] = useState<GalleryAlbumDetail | null>(null);
  const [images, setImages] = useState<GalleryImageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Per-image inline draft state for caption / alt_text / display_order
  const [drafts, setDrafts] = useState<
    Record<string, { caption: string; alt_text: string; display_order: number }>
  >({});
  const [savingImageId, setSavingImageId] = useState<string | null>(null);
  const [savedBadgeId, setSavedBadgeId] = useState<string | null>(null);
  const [busyImageId, setBusyImageId] = useState<string | null>(null);
  const [togglingPublish, setTogglingPublish] = useState(false);

  const syncDrafts = (imgList: GalleryImageItem[]) => {
    const map: Record<
      string,
      { caption: string; alt_text: string; display_order: number }
    > = {};
    imgList.forEach((img) => {
      map[img.public_id] = {
        caption: img.caption || "",
        alt_text: img.alt_text || "",
        display_order: img.display_order ?? 0,
      };
    });
    setDrafts(map);
  };

  useEffect(() => {
    if (!publicId) return;
    setLoading(true);
    setError(null);

    getAdminGalleryAlbumDetail(publicId)
      .then((data) => {
        setAlbum(data);
        const sorted = [...(data.images || [])].sort(
          (a, b) => a.display_order - b.display_order
        );
        setImages(sorted);
        syncDrafts(sorted);
      })
      .catch((err: any) => {
        setError(
          err?.response?.data?.detail || "Unable to load gallery album."
        );
      })
      .finally(() => setLoading(false));
  }, [publicId]);

  const handleTogglePublish = async () => {
    if (!album) return;
    try {
      setTogglingPublish(true);
      const updated = await updateAdminGalleryAlbum(album.public_id, {
        is_published: !album.is_published,
      });
      setAlbum((prev) => (prev ? { ...prev, ...updated } : null));
    } catch (err: any) {
      alert(err?.response?.data?.detail || "Could not update publish status.");
    } finally {
      setTogglingPublish(false);
    }
  };

  const handleUploadedBatch = (newItems: GalleryImageItem[]) => {
    const merged = [...images, ...newItems].sort(
      (a, b) => a.display_order - b.display_order
    );
    setImages(merged);
    syncDrafts(merged);
  };

  const handleSetCover = async (img: GalleryImageItem) => {
    if (!img.is_active) {
      alert("Activate this image before setting it as the album cover.");
      return;
    }
    try {
      setBusyImageId(img.public_id);
      const updated = await setAdminGalleryCoverImage(img.public_id);
      setImages((prev) =>
        prev.map((item) => ({
          ...item,
          is_cover: item.public_id === updated.public_id,
        }))
      );
    } catch (err: any) {
      alert(err?.response?.data?.detail || "Failed to set cover image.");
    } finally {
      setBusyImageId(null);
    }
  };

  const handleSaveMetadata = async (imagePublicId: string) => {
    const draft = drafts[imagePublicId];
    if (!draft) return;

    try {
      setSavingImageId(imagePublicId);
      const updated = await updateAdminGalleryImage(imagePublicId, {
        caption: draft.caption.trim() || null,
        alt_text: draft.alt_text.trim() || null,
        display_order: Number(draft.display_order) || 0,
      });

      setImages((prev) =>
        prev
          .map((item) => (item.public_id === updated.public_id ? updated : item))
          .sort((a, b) => a.display_order - b.display_order)
      );
      setSavedBadgeId(imagePublicId);
      setTimeout(() => setSavedBadgeId(null), 1500);
    } catch (err: any) {
      alert(err?.response?.data?.detail || "Failed to update image details.");
    } finally {
      setSavingImageId(null);
    }
  };

  const handleToggleImageActive = async (img: GalleryImageItem) => {
    try {
      setBusyImageId(img.public_id);
      const updated = await updateAdminGalleryImage(img.public_id, {
        is_active: !img.is_active,
      });
      setImages((prev) =>
        prev.map((item) => (item.public_id === updated.public_id ? updated : item))
      );
    } catch (err: any) {
      alert(err?.response?.data?.detail || "Failed to toggle image visibility.");
    } finally {
      setBusyImageId(null);
    }
  };

  const handleDeleteImage = async (imagePublicId: string) => {
    if (!confirm("Permanently delete this photo from Cloudinary and the album?")) {
      return;
    }
    try {
      setBusyImageId(imagePublicId);
      await deleteAdminGalleryImage(imagePublicId);
      setImages((prev) => prev.filter((item) => item.public_id !== imagePublicId));
    } catch (err: any) {
      alert(err?.response?.data?.detail || "Failed to delete photo.");
    } finally {
      setBusyImageId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4">
        <Loader2 className="w-8 h-8 text-[#2D5A1E] animate-spin" />
        <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
          Loading Album Studio...
        </p>
      </div>
    );
  }

  if (error || !album) {
    return (
      <div className="max-w-xl mx-auto my-12 p-6 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center space-x-2">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <span>{error || "Album not found."}</span>
      </div>
    );
  }

  return (
    <div className="w-full space-y-8 pb-20">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#2D5A1E]/15">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Link
              href="/admin/gallery"
              className="text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-[#2D5A1E] flex items-center space-x-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Albums</span>
            </Link>
            <span className="text-neutral-300">/</span>
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#639E1F]">
              Album Studio ({images.length} Photos)
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-light text-[#172B15] tracking-tight">
            {album.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={togglingPublish}
            onClick={handleTogglePublish}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center space-x-2 shadow-sm ${
              album.is_published
                ? "bg-[#8CC63F]/20 text-[#2D5A1E] border border-[#8CC63F]/50"
                : "bg-amber-50 text-amber-800 border border-amber-200"
            }`}
          >
            {togglingPublish ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : album.is_published ? (
              <Eye className="w-3.5 h-3.5" />
            ) : (
              <EyeOff className="w-3.5 h-3.5" />
            )}
            <span>{album.is_published ? "Published (Live)" : "Draft — Click to Publish"}</span>
          </button>

          {album.is_published && (
            <Link
              href={`/gallery/${album.slug}`}
              target="_blank"
              className="px-4 py-2.5 rounded-xl bg-white border border-[#2D5A1E]/20 text-[#2D5A1E] text-xs font-bold uppercase tracking-wider hover:bg-[#F2F8ED] flex items-center space-x-1.5"
            >
              <span>View Public</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Bulk Upload Dropzone */}
      <BulkImageUploader
        albumPublicId={album.public_id}
        onUploaded={handleUploadedBatch}
      />

      {/* Album Media Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#172B15]">
            Album Photos ({images.length})
          </h2>
          <span className="text-[11px] text-neutral-400">
            Click the star icon to designate the album cover image
          </span>
        </div>

        {images.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-neutral-300 p-14 text-center text-xs text-neutral-400">
            This album has no photos yet. Drag and drop images above to begin.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {images.map((img) => {
              const draft = drafts[img.public_id] || {
                caption: img.caption || "",
                alt_text: img.alt_text || "",
                display_order: img.display_order ?? 0,
              };

              return (
                <div
                  key={img.public_id}
                  className={`bg-white rounded-3xl border overflow-hidden shadow-sm flex flex-col justify-between transition-all ${
                    img.is_cover
                      ? "border-[#639E1F] ring-2 ring-[#8CC63F]/25"
                      : "border-[#2D5A1E]/15"
                  } ${!img.is_active ? "opacity-65" : ""}`}
                >
                  {/* Image Preview & Quick Controls */}
                  <div>
                    <div className="relative aspect-[16/10] bg-[#FAFAF7] border-b border-neutral-100 overflow-hidden">
                      <img
                        src={img.image_url}
                        alt={img.alt_text || album.title}
                        className="w-full h-full object-cover"
                      />

                      {/* Top Overlay Badges */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                        {img.is_cover ? (
                          <span className="px-2.5 py-1 rounded-full bg-[#8CC63F] text-[#172B15] text-[10px] font-bold uppercase tracking-wider flex items-center space-x-1 shadow-sm">
                            <Star className="w-3 h-3 fill-current" />
                            <span>Album Cover</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={busyImageId === img.public_id}
                            onClick={() => handleSetCover(img)}
                            className="px-2.5 py-1 rounded-full bg-black/65 text-white hover:bg-[#2D5A1E] text-[10px] font-bold uppercase tracking-wider flex items-center space-x-1 backdrop-blur-xs transition-colors"
                          >
                            <Star className="w-3 h-3" />
                            <span>Set Cover</span>
                          </button>
                        )}

                        <div className="flex items-center space-x-1.5">
                          <button
                            type="button"
                            disabled={busyImageId === img.public_id}
                            onClick={() => handleToggleImageActive(img)}
                            title={img.is_active ? "Hide from public" : "Show on public"}
                            className="p-1.5 rounded-full bg-black/65 text-white hover:bg-black backdrop-blur-xs"
                          >
                            {img.is_active ? (
                              <Eye className="w-3.5 h-3.5" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5 text-amber-300" />
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={busyImageId === img.public_id}
                            onClick={() => handleDeleteImage(img.public_id)}
                            title="Delete Photo"
                            className="p-1.5 rounded-full bg-red-600/90 text-white hover:bg-red-700"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Inline Metadata Inputs */}
                    <div className="p-5 space-y-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                          Caption
                        </label>
                        <input
                          type="text"
                          value={draft.caption}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [img.public_id]: {
                                ...draft,
                                caption: e.target.value,
                              },
                            }))
                          }
                          placeholder="Photo caption shown in lightbox..."
                          className="w-full px-3 py-2 rounded-xl bg-[#FAFAF7] border border-neutral-200 text-xs text-[#172B15]"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="col-span-2 space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                            Alt Text
                          </label>
                          <input
                            type="text"
                            value={draft.alt_text}
                            onChange={(e) =>
                              setDrafts((prev) => ({
                                ...prev,
                                [img.public_id]: {
                                  ...draft,
                                  alt_text: e.target.value,
                                },
                              }))
                            }
                            placeholder="SEO alt description"
                            className="w-full px-3 py-2 rounded-xl bg-[#FAFAF7] border border-neutral-200 text-xs text-[#172B15]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                            Order
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={draft.display_order}
                            onChange={(e) =>
                              setDrafts((prev) => ({
                                ...prev,
                                [img.public_id]: {
                                  ...draft,
                                  display_order: Number(e.target.value),
                                },
                              }))
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#FAFAF7] border border-neutral-200 text-xs font-mono text-[#172B15]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Save Metadata Button */}
                  <div className="px-5 py-3 bg-[#FAFAF7] border-t border-neutral-100 flex justify-end">
                    <button
                      type="button"
                      disabled={savingImageId === img.public_id}
                      onClick={() => handleSaveMetadata(img.public_id)}
                      className="px-4 py-1.5 rounded-xl bg-[#2D5A1E] text-white text-[11px] font-bold uppercase tracking-wider hover:bg-[#234717] transition-colors flex items-center space-x-1.5 disabled:opacity-50"
                    >
                      {savingImageId === img.public_id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : savedBadgeId === img.public_id ? (
                        <Check className="w-3 h-3 text-[#8CC63F]" />
                      ) : null}
                      <span>
                        {savedBadgeId === img.public_id ? "Saved" : "Update Info"}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}