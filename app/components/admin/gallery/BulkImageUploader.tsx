"use client";

import React, { useRef, useState } from "react";
import {
  UploadCloud,
  Loader2,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import {
  GalleryImageItem,
  bulkUploadAdminGalleryImages,
} from "@/lib/services/galleryService";

interface Props {
  albumPublicId: string;
  onUploaded: (newItems: GalleryImageItem[]) => void;
}

export default function BulkImageUploader({
  albumPublicId,
  onUploaded,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [summaryMsg, setSummaryMsg] = useState<string | null>(null);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);

  const handleFiles = async (fileList: FileList | File[]) => {
    const allFiles = Array.from(fileList);
    if (allFiles.length === 0) return;

    setSummaryMsg(null);
    setUploadErrors([]);

    // Split into batches of 10 to respect backend MAX_FILES_PER_REQUEST = 10
    const batches: File[][] = [];
    for (let i = 0; i < allFiles.length; i += 10) {
      batches.push(allFiles.slice(i, i + 10));
    }

    setUploading(true);
    let totalUploaded = 0;
    const accumulatedItems: GalleryImageItem[] = [];
    const accumulatedErrors: string[] = [];

    try {
      for (const batch of batches) {
        const res = await bulkUploadAdminGalleryImages(albumPublicId, batch);
        totalUploaded += res.uploaded || 0;
        if (Array.isArray(res.items)) {
          accumulatedItems.push(...res.items);
        }
        if (Array.isArray(res.errors) && res.errors.length > 0) {
          accumulatedErrors.push(...res.errors);
        }
      }

      if (accumulatedItems.length > 0) {
        onUploaded(accumulatedItems);
        setSummaryMsg(
          `Uploaded ${totalUploaded} image${totalUploaded === 1 ? "" : "s"} to Cloudinary.`
        );
      }

      if (accumulatedErrors.length > 0) {
        setUploadErrors(accumulatedErrors);
      }
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setUploadErrors([
        typeof detail === "string"
          ? detail
          : err?.message || "Bulk upload failed.",
      ]);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-[#2D5A1E]/15 p-6 sm:p-8 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#2D5A1E]">
            Bulk Photo Uploader
          </h3>
          <p className="text-[11px] text-neutral-500 mt-0.5">
            Select up to 10 high-resolution photos per batch (JPG, PNG, WebP)
          </p>
        </div>
      </div>

      <div
        onClick={() => !uploading && fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (!uploading && e.dataTransfer.files) {
            handleFiles(e.dataTransfer.files);
          }
        }}
        className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
          isDragging
            ? "border-[#639E1F] bg-[#8CC63F]/10"
            : "border-neutral-300 bg-[#FAFAF7] hover:border-[#2D5A1E]/60"
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
        />

        <div className="space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#8CC63F]/20 text-[#2D5A1E] flex items-center justify-center mx-auto">
            {uploading ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              <UploadCloud className="w-6 h-6" />
            )}
          </div>
          <p className="text-xs font-bold text-[#172B15]">
            {uploading
              ? "Uploading photos to Cloudinary CDN..."
              : "Click or drag & drop album photos here"}
          </p>
          <p className="text-[11px] text-neutral-400">
            Photos are appended automatically in sequence
          </p>
        </div>
      </div>

      {summaryMsg && (
        <div className="p-3.5 rounded-2xl bg-[#8CC63F]/20 border border-[#8CC63F]/40 text-[#172B15] text-xs font-semibold flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-[#2D5A1E] shrink-0" />
          <span>{summaryMsg}</span>
        </div>
      )}

      {uploadErrors.length > 0 && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs space-y-1">
          <div className="font-bold flex items-center space-x-1.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Some files could not be uploaded:</span>
          </div>
          <ul className="list-disc pl-5 text-[11px] space-y-0.5">
            {uploadErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}