"use client";

import React, { useRef, useState } from "react";
import {
  Image as ImageIcon,
  UploadCloud,
  Trash2,
  Star,
  Loader2,
} from "lucide-react";
import {
  NewsImageItem,
  uploadAdminNewsImage,
  deleteAdminNewsImage,
} from "@/lib/services/newsService";

export interface QueuedNewsImage {
  file: File;
  previewUrl: string;
  altText: string;
  isCover: boolean;
}

interface LiveProps {
  mode: "live";
  newsPublicId: string;
  articleTitle: string;
  images: NewsImageItem[];
  onImagesChange: (updated: NewsImageItem[]) => void;
}

interface QueueProps {
  mode: "queue";
  queuedImages: QueuedNewsImage[];
  onQueueChange: (updated: QueuedNewsImage[]) => void;
}

type Props = LiveProps | QueueProps;

const MAX_IMAGES = 5;

export default function NewsGalleryManager(props: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [altInput, setAltInput] = useState("");

  const currentCount =
    props.mode === "live" ? props.images.length : props.queuedImages.length;

  const handleFilesSelected = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    const availableSlots = MAX_IMAGES - currentCount;
    if (availableSlots <= 0) {
      alert(`Maximum limit of ${MAX_IMAGES} images reached.`);
      return;
    }

    const batch = fileArray.slice(0, availableSlots);

    if (props.mode === "queue") {
      const additions: QueuedNewsImage[] = batch.map((file, idx) => ({
        file,
        previewUrl: URL.createObjectURL(file),
        altText: altInput.trim() || file.name.replace(/\.[^/.]+$/, ""),
        isCover: props.queuedImages.length === 0 && idx === 0,
      }));
      props.onQueueChange([...props.queuedImages, ...additions]);
      setAltInput("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    // Live Cloudinary upload mode
    try {
      setUploading(true);
      const uploadedList: NewsImageItem[] = [];

      for (let i = 0; i < batch.length; i++) {
        const file = batch[i];
        const isCover = props.images.length === 0 && i === 0;
        const created = await uploadAdminNewsImage(props.newsPublicId, file, {
          alt_text: altInput.trim() || props.articleTitle || file.name,
          display_order: props.images.length + i,
          is_cover: isCover,
        });
        uploadedList.push(created);
      }

      props.onImagesChange([...props.images, ...uploadedList]);
      setAltInput("");
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      alert(
        typeof detail === "string"
          ? detail
          : "Failed to upload image to Cloudinary."
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDeleteLive = async (imagePublicId: string) => {
    if (props.mode !== "live") return;
    if (!confirm("Remove this image from the article and Cloudinary?")) return;

    try {
      setDeletingId(imagePublicId);
      await deleteAdminNewsImage(imagePublicId);
      props.onImagesChange(
        props.images.filter((img) => img.public_id !== imagePublicId)
      );
    } catch (err: any) {
      alert(err?.response?.data?.detail || "Failed to delete image.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleRemoveQueued = (index: number) => {
    if (props.mode !== "queue") return;
    const target = props.queuedImages[index];
    if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);

    const next = props.queuedImages.filter((_, i) => i !== index);
    if (next.length > 0 && !next.some((item) => item.isCover)) {
      next[0].isCover = true;
    }
    props.onQueueChange(next);
  };

  const handleSetQueuedCover = (index: number) => {
    if (props.mode !== "queue") return;
    props.onQueueChange(
      props.queuedImages.map((item, i) => ({
        ...item,
        isCover: i === index,
      }))
    );
  };

  return (
    <div className="bg-white rounded-3xl border border-[#2D5A1E]/15 p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
        <div className="flex items-center space-x-2 text-[#2D5A1E]">
          <ImageIcon className="w-5 h-5" />
          <h3 className="text-xs font-bold uppercase tracking-widest">
            Article Media Gallery ({currentCount}/{MAX_IMAGES})
          </h3>
        </div>
        <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">
          {props.mode === "live"
            ? "Cloudinary Direct Sync"
            : "Uploads on Article Save"}
        </span>
      </div>

      {/* Image Grid */}
      {currentCount > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {props.mode === "live"
            ? props.images.map((img) => (
                <div
                  key={img.public_id}
                  className={`relative group rounded-2xl border-2 overflow-hidden bg-[#FAFAF7] aspect-square flex items-center justify-center ${
                    img.is_cover
                      ? "border-[#8CC63F] ring-2 ring-[#8CC63F]/25"
                      : "border-neutral-200"
                  }`}
                >
                  <img
                    src={img.image_url}
                    alt={img.alt_text || "Article media"}
                    className="w-full h-full object-cover"
                  />

                  {img.is_cover && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#8CC63F] text-[#172B15] text-[9px] font-bold uppercase tracking-wider flex items-center space-x-1 shadow-xs">
                      <Star className="w-2.5 h-2.5 fill-current" />
                      <span>Cover</span>
                    </span>
                  )}

                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-2">
                    <button
                      type="button"
                      disabled={deletingId === img.public_id}
                      onClick={() => handleDeleteLive(img.public_id)}
                      className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider hover:bg-red-700 flex items-center space-x-1"
                    >
                      {deletingId === img.public_id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Trash2 className="w-3 h-3" />
                      )}
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))
            : props.queuedImages.map((item, idx) => (
                <div
                  key={idx}
                  className={`relative group rounded-2xl border-2 overflow-hidden bg-[#FAFAF7] aspect-square flex items-center justify-center ${
                    item.isCover
                      ? "border-[#8CC63F] ring-2 ring-[#8CC63F]/25"
                      : "border-neutral-200"
                  }`}
                >
                  <img
                    src={item.previewUrl}
                    alt={item.altText}
                    className="w-full h-full object-cover"
                  />

                  {item.isCover && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#8CC63F] text-[#172B15] text-[9px] font-bold uppercase tracking-wider flex items-center space-x-1 shadow-xs">
                      <Star className="w-2.5 h-2.5 fill-current" />
                      <span>Cover</span>
                    </span>
                  )}

                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                    {!item.isCover && (
                      <button
                        type="button"
                        onClick={() => handleSetQueuedCover(idx)}
                        className="w-full py-1.5 rounded-lg bg-white text-[#172B15] text-[10px] font-bold uppercase tracking-wider hover:bg-neutral-100"
                      >
                        Set Cover
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveQueued(idx)}
                      className="w-full py-1.5 rounded-lg bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider hover:bg-red-700 flex items-center justify-center space-x-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))}
        </div>
      ) : (
        <div className="py-8 text-center text-neutral-400 text-xs bg-[#FAFAF7] rounded-2xl border border-dashed border-neutral-300">
          No images attached yet. Upload up to {MAX_IMAGES} editorial photos below.
        </div>
      )}

      {/* Upload Dropzone & Optional Alt Text */}
      {currentCount < MAX_IMAGES && (
        <div className="space-y-3 pt-2">
          <input
            type="text"
            value={altInput}
            onChange={(e) => setAltInput(e.target.value)}
            placeholder="Optional image alt-text / caption before selecting file..."
            className="w-full px-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15] focus:outline-none focus:border-[#639E1F]"
          />

          <div
            onClick={() => !uploading && fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (!uploading && e.dataTransfer.files) {
                handleFilesSelected(e.dataTransfer.files);
              }
            }}
            className="border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all border-neutral-300 bg-[#FAFAF7] hover:border-[#2D5A1E]/60"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) =>
                e.target.files && handleFilesSelected(e.target.files)
              }
              multiple
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
            />
            <div className="space-y-1.5">
              <div className="w-10 h-10 rounded-xl bg-[#8CC63F]/20 text-[#2D5A1E] flex items-center justify-center mx-auto">
                {uploading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <UploadCloud className="w-5 h-5" />
                )}
              </div>
              <p className="text-xs font-bold text-[#172B15]">
                {uploading
                  ? "Uploading media to Cloudinary..."
                  : "Click or drag & drop images here (JPG, PNG, WebP)"}
              </p>
              <p className="text-[11px] text-neutral-400">
                First uploaded image automatically serves as the article cover
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}