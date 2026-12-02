"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Save,
  Loader2,
  AlertCircle,
  Eye,
  ArrowUpRight,
  Calendar,
  Link2,
  Image as ImageIcon,
} from "lucide-react";
import {
  AnnouncementItem,
  AnnouncementType,
  createAdminAnnouncement,
  updateAdminAnnouncement,
} from "@/lib/announcementService";

interface Props {
  isOpen: boolean;
  editingItem: AnnouncementItem | null;
  onClose: () => void;
  onSaved: (saved: AnnouncementItem, isEdit: boolean) => void;
}

// Helper: ISO string -> HTML datetime-local format (YYYY-MM-DDTHH:mm)
function toLocalDateTimeInput(isoString: string | null): string {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function AnnouncementFormModal({
  isOpen,
  editingItem,
  onClose,
  onSaved,
}: Props) {
  const isEdit = Boolean(editingItem);

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [announcementType, setAnnouncementType] =
    useState<AnnouncementType>("INFO");
  const [imageUrl, setImageUrl] = useState("");
  const [buttonText, setButtonText] = useState("");
  const [buttonUrl, setButtonUrl] = useState("");
  const [priority, setPriority] = useState<number>(100);
  const [isActive, setIsActive] = useState<boolean>(true);
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);

    if (editingItem) {
      setTitle(editingItem.title || "");
      setMessage(editingItem.message || "");
      setAnnouncementType(
        (editingItem.announcement_type as AnnouncementType) || "INFO"
      );
      setImageUrl(editingItem.image_url || "");
      setButtonText(editingItem.button_text || "");
      setButtonUrl(editingItem.button_url || "");
      setPriority(editingItem.priority ?? 0);
      setIsActive(editingItem.is_active ?? true);
      setStartAt(toLocalDateTimeInput(editingItem.start_at));
      setEndAt(toLocalDateTimeInput(editingItem.end_at));
    } else {
      setTitle("");
      setMessage("");
      setAnnouncementType("INFO");
      setImageUrl("");
      setButtonText("");
      setButtonUrl("");
      setPriority(100);
      setIsActive(true);
      setStartAt("");
      setEndAt("");
    }
  }, [isOpen, editingItem]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const payload = {
        title: title.trim(),
        message: message.trim(),
        announcement_type: announcementType,
        image_url: imageUrl.trim() || null,
        button_text: buttonText.trim() || null,
        button_url: buttonUrl.trim() || null,
        priority: Number(priority) || 0,
        is_active: isActive,
        start_at: startAt || null,
        end_at: endAt || null,
      };

      const saved =
        isEdit && editingItem
          ? await updateAdminAnnouncement(editingItem.public_id, payload)
          : await createAdminAnnouncement(payload);

      onSaved(saved, isEdit);
      onClose();
    } catch (err: any) {
      const detail = err?.response?.data?.detail || err?.message;
      setError(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
          ? detail.map((d: any) => d.msg).join(", ")
          : "Failed to save announcement."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Live preview styling
  const previewBannerColors: Record<AnnouncementType, string> = {
    INFO: "bg-[#172B15] text-white border-[#2D5A1E]",
    SUCCESS: "bg-[#2D5A1E] text-white border-[#8CC63F]/40",
    WARNING: "bg-amber-950 text-amber-50 border-amber-500/40",
    PROMOTION: "bg-gradient-to-r from-[#172B15] via-[#234717] to-[#172B15] text-white border-[#8CC63F]/50",
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-2xl bg-white rounded-3xl border border-[#2D5A1E]/20 shadow-2xl overflow-hidden my-8"
          >
            {/* Modal Header */}
            <div className="px-6 py-5 bg-[#FAFAF7] border-b border-neutral-200/80 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#639E1F] block">
                  Storefront Broadcast Engine
                </span>
                <h2 className="text-lg font-serif font-bold text-[#172B15]">
                  {isEdit ? "Edit Announcement" : "Create New Announcement"}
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

            <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
              {error && (
                <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Live Storefront Preview Strip */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 flex items-center space-x-1">
                  <Eye className="w-3 h-3 text-[#639E1F]" />
                  <span>Live Storefront Preview</span>
                </span>
                <div
                  className={`rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 transition-all ${previewBannerColors[announcementType]}`}
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    {imageUrl && (
                      <img
                        src={imageUrl}
                        alt="Preview"
                        className="w-9 h-9 rounded-lg object-cover border border-white/20 shrink-0"
                        onError={(e) => (e.currentTarget.style.display = "none")}
                      />
                    )}
                    <div className="text-xs leading-snug truncate">
                      <span className="font-bold text-[#8CC63F] mr-2">
                        {title || "Announcement Headline"}
                      </span>
                      <span className="text-white/90">
                        {message || "Your storefront broadcast message appears here..."}
                      </span>
                    </div>
                  </div>
                  {buttonText && (
                    <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-[#8CC63F] text-[#172B15] text-[10px] font-bold uppercase tracking-wider shrink-0">
                      <span>{buttonText}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </span>
                  )}
                </div>
              </div>

              {/* Title & Type */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                    Headline Title *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={200}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Monsoon Cold-Chain Dispatch Update"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15] focus:outline-none focus:border-[#639E1F]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                    Type *
                  </label>
                  <select
                    value={announcementType}
                    onChange={(e) =>
                      setAnnouncementType(e.target.value as AnnouncementType)
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15] focus:outline-none focus:border-[#639E1F]"
                  >
                    <option value="INFO">INFO</option>
                    <option value="PROMOTION">PROMOTION</option>
                    <option value="SUCCESS">SUCCESS</option>
                    <option value="WARNING">WARNING</option>
                  </select>
                </div>
              </div>

              {/* Message */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                  Broadcast Message *
                </label>
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Enter clear, concise copy for storefront visitors..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15] focus:outline-none focus:border-[#639E1F]"
                />
              </div>

              {/* Priority & Image URL */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                    Priority (0–1000)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    value={priority}
                    onChange={(e) => setPriority(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs font-mono text-[#172B15] focus:outline-none focus:border-[#639E1F]"
                  />
                  <span className="text-[10px] text-neutral-400 block">
                    Higher values display first
                  </span>
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 flex items-center space-x-1">
                    <ImageIcon className="w-3 h-3" />
                    <span>Optional Banner / Thumbnail Image URL</span>
                  </label>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://res.cloudinary.com/..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15] focus:outline-none focus:border-[#639E1F]"
                  />
                </div>
              </div>

              {/* Paired CTA Fields */}
              <div className="p-4 rounded-2xl bg-[#FAFAF7] border border-neutral-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#2D5A1E] flex items-center space-x-1.5">
                    <Link2 className="w-3.5 h-3.5" />
                    <span>Call-To-Action Button (Optional Pair)</span>
                  </span>
                  <span className="text-[10px] text-neutral-400">
                    Provide both or leave both blank
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    maxLength={100}
                    value={buttonText}
                    onChange={(e) => setButtonText(e.target.value)}
                    placeholder="Button Label (e.g., Explore Formulas)"
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-xs text-[#172B15] focus:outline-none focus:border-[#639E1F]"
                  />
                  <input
                    type="url"
                    value={buttonUrl}
                    onChange={(e) => setButtonUrl(e.target.value)}
                    placeholder="https://energymaxgroup.in/shop"
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-xs text-[#172B15] focus:outline-none focus:border-[#639E1F]"
                  />
                </div>
              </div>

              {/* Schedule Window */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 flex items-center space-x-1">
                    <Calendar className="w-3 h-3" />
                    <span>Start At (Optional)</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={startAt}
                    onChange={(e) => setStartAt(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15] focus:outline-none focus:border-[#639E1F]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 flex items-center space-x-1">
                    <Calendar className="w-3 h-3" />
                    <span>End At (Optional)</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={endAt}
                    onChange={(e) => setEndAt(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15] focus:outline-none focus:border-[#639E1F]"
                  />
                </div>
              </div>

              {/* Active Toggle */}
              <label className="flex items-center space-x-3 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded text-[#2D5A1E] focus:ring-[#639E1F]"
                />
                <span className="text-xs font-semibold text-[#172B15]">
                  Publish immediately (Active on storefront when within schedule window)
                </span>
              </label>

              {/* Modal Footer */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-neutral-100 text-neutral-600 text-xs font-bold uppercase tracking-wider hover:bg-neutral-200 transition-colors"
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
                  <span>{isEdit ? "Save Changes" : "Publish Announcement"}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}