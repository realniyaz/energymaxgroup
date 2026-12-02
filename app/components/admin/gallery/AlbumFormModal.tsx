"use client";

import React, { useEffect, useState } from "react";
import { X, Save, Loader2, AlertCircle } from "lucide-react";
import {
  GalleryAlbumItem,
  createAdminGalleryAlbum,
  updateAdminGalleryAlbum,
  slugifyAlbumTitle,
} from "@/lib/services/galleryService";

interface Props {
  isOpen: boolean;
  editingAlbum: GalleryAlbumItem | null;
  onClose: () => void;
  onSaved: (album: GalleryAlbumItem, isEdit: boolean) => void;
}

export default function AlbumFormModal({
  isOpen,
  editingAlbum,
  onClose,
  onSaved,
}: Props) {
  const isEdit = Boolean(editingAlbum);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [description, setDescription] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [isActive, setIsActive] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);

    if (editingAlbum) {
      setTitle(editingAlbum.title || "");
      setSlug(editingAlbum.slug || "");
      setSlugManuallyEdited(true);
      setDescription(editingAlbum.description || "");
      setIsPublished(Boolean(editingAlbum.is_published));
      setIsActive(editingAlbum.is_active !== false);
    } else {
      setTitle("");
      setSlug("");
      setSlugManuallyEdited(false);
      setDescription("");
      setIsPublished(false);
      setIsActive(true);
    }
  }, [isOpen, editingAlbum]);

  if (!isOpen) return null;

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugManuallyEdited) {
      setSlug(slugifyAlbumTitle(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const cleanSlug = slugifyAlbumTitle(slug || title);

      if (isEdit && editingAlbum) {
        const updated = await updateAdminGalleryAlbum(editingAlbum.public_id, {
          title: title.trim(),
          slug: cleanSlug,
          description: description.trim() || null,
          is_published: isPublished,
          is_active: isActive,
        });
        onSaved(updated, true);
      } else {
        const created = await createAdminGalleryAlbum({
          title: title.trim(),
          slug: cleanSlug,
          description: description.trim() || null,
        });

        // If user checked "Publish Immediately", patch is_published right after creation
        if (isPublished && created.public_id) {
          const published = await updateAdminGalleryAlbum(created.public_id, {
            is_published: true,
          });
          onSaved(published, false);
        } else {
          onSaved(created, false);
        }
      }

      onClose();
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
          ? detail.map((d: any) => d.msg).join(", ")
          : err?.message || "Failed to save gallery album."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-[#2D5A1E]/20 shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-5 bg-[#FAFAF7] border-b border-neutral-200/80 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#639E1F] block">
              Media Archive
            </span>
            <h2 className="text-lg font-serif font-bold text-[#172B15]">
              {isEdit ? "Edit Album Metadata" : "Create New Gallery Album"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-[#172B15] hover:bg-neutral-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
              Album Title *
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={255}
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g., WHO-GMP Manufacturing Facility & R&D Lab"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15] focus:outline-none focus:border-[#639E1F]"
            />
          </div>

          <div className="space-y-1.5">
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
              placeholder="who-gmp-manufacturing-facility"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs font-mono text-[#172B15] focus:outline-none focus:border-[#639E1F]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
              Album Description (Optional)
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief summary of the event, facility, or collection..."
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15] focus:outline-none focus:border-[#639E1F]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="flex items-center space-x-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="w-4 h-4 rounded text-[#2D5A1E]"
              />
              <span className="text-xs font-semibold text-[#172B15]">
                Publish to Public Gallery
              </span>
            </label>

            {isEdit && (
              <label className="flex items-center space-x-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded text-[#2D5A1E]"
                />
                <span className="text-xs font-semibold text-[#172B15]">
                  Active Record
                </span>
              </label>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-neutral-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-neutral-100 text-neutral-600 text-xs font-bold uppercase tracking-wider hover:bg-neutral-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-[#2D5A1E] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#234717] transition-all flex items-center space-x-2 shadow-md disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{isEdit ? "Save Changes" : "Create & Manage Photos"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}