"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Trash2, Loader2 } from "lucide-react";
import {
  AnnouncementItem,
  deleteAdminAnnouncement,
} from "@/lib/announcementService";

interface Props {
  item: AnnouncementItem | null;
  onClose: () => void;
  onDeleted: (publicId: string) => void;
}

export default function DeleteAnnouncementModal({
  item,
  onClose,
  onDeleted,
}: Props) {
  const [deleting, setDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!item) return;
    setDeleting(true);
    try {
      await deleteAdminAnnouncement(item.public_id);
      onDeleted(item.public_id);
      onClose();
    } catch (err: any) {
      alert(
        err?.response?.data?.detail || "Failed to delete announcement."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AnimatePresence>
      {item && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md bg-white rounded-3xl border border-red-200 p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-serif font-bold text-[#172B15]">
                  Delete Announcement?
                </h3>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  You are permanently removing{" "}
                  <span className="font-bold text-[#172B15]">"{item.title}"</span>.
                  It will immediately disappear from the public storefront.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2 border-t border-neutral-100">
              <button
                type="button"
                onClick={onClose}
                disabled={deleting}
                className="px-4 py-2 rounded-xl bg-neutral-100 text-neutral-600 text-xs font-bold uppercase tracking-wider hover:bg-neutral-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold uppercase tracking-wider hover:bg-red-700 flex items-center space-x-1.5 shadow-sm disabled:opacity-50"
              >
                {deleting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>Delete Permanently</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}