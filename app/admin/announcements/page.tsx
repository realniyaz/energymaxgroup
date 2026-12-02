"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Megaphone,
  Plus,
  RefreshCw,
  Search,
  Edit3,
  Trash2,
  Loader2,
  AlertTriangle,
  ExternalLink,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Layers,
  CheckCircle2,
  Clock,
} from "lucide-react";
import {
  AnnouncementItem,
  getAdminAnnouncements,
  updateAdminAnnouncementStatus,
} from "@/lib/announcementService";
import AnnouncementTypeBadge from "../../components/admin/announcements/AnnouncementTypeBadge";
import AnnouncementFormModal from "../../components/admin/announcements/AnnouncementFormModal";
import DeleteAnnouncementModal from "../../components/admin/announcements/DeleteAnnouncementModal";

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

export default function AdminAnnouncementsPage() {
  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Modal States
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AnnouncementItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<AnnouncementItem | null>(null);

  const fetchAnnouncements = async () => {
    setLoading(true);
    setError(null);
    try {
      const isActiveParam =
        statusFilter === "ALL"
          ? undefined
          : statusFilter === "ACTIVE"
          ? true
          : false;

      const data = await getAdminAnnouncements({
        page,
        page_size: pageSize,
        is_active: isActiveParam,
      });

      setItems(data.items);
      setTotal(data.total);
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : "Failed to synchronize announcements."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, [page, statusFilter]);

  const handleToggleStatus = async (item: AnnouncementItem) => {
    try {
      setTogglingId(item.public_id);
      const updated = await updateAdminAnnouncementStatus(
        item.public_id,
        !item.is_active
      );
      setItems((prev) =>
        prev.map((a) => (a.public_id === updated.public_id ? updated : a))
      );
    } catch (err: any) {
      alert(
        err?.response?.data?.detail || "Could not update announcement status."
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleSaved = (saved: AnnouncementItem, isEdit: boolean) => {
    if (isEdit) {
      setItems((prev) =>
        prev.map((a) => (a.public_id === saved.public_id ? saved : a))
      );
    } else {
      fetchAnnouncements();
    }
  };

  const handleDeleted = (publicId: string) => {
    setItems((prev) => prev.filter((a) => a.public_id !== publicId));
    setTotal((prev) => Math.max(0, prev - 1));
  };

  // Client-side search filter on current page
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.message.toLowerCase().includes(q) ||
        a.announcement_type.toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

  // KPI Metrics
  const activeCount = items.filter((a) => a.is_active).length;
  const scheduledCount = items.filter((a) => a.start_at || a.end_at).length;
  const highestPriority = items.reduce(
    (max, a) => (a.is_active && a.priority > max ? a.priority : max),
    0
  );

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="w-full space-y-6 pb-20">
      {/* Top Header */}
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
              Storefront Communications
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-light text-[#172B15] tracking-tight">
            Public <span className="font-serif italic text-[#639E1F]">Announcements</span>
          </h1>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchAnnouncements}
            className="px-4 py-2.5 rounded-xl bg-white border border-[#2D5A1E]/20 text-[#2D5A1E] text-xs font-bold uppercase tracking-wider hover:bg-[#F2F8ED] transition-all flex items-center space-x-2 shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Sync</span>
          </button>

          <button
            onClick={() => {
              setEditingItem(null);
              setFormModalOpen(true);
            }}
            className="px-5 py-2.5 rounded-xl bg-[#2D5A1E] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#234717] transition-all flex items-center space-x-2 shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>New Broadcast</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#2D5A1E]/15 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 block">
              Total Broadcasts
            </span>
            <p className="text-2xl font-light text-[#172B15] pt-1">{total}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#8CC63F]/15 text-[#2D5A1E] flex items-center justify-center">
            <Megaphone className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#2D5A1E]/15 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 block">
              Active on Page
            </span>
            <p className="text-2xl font-light text-[#2D5A1E] pt-1">{activeCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#8CC63F]/20 text-[#2D5A1E] flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#2D5A1E]/15 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 block">
              Time-Scheduled
            </span>
            <p className="text-2xl font-light text-[#172B15] pt-1">{scheduledCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#2D5A1E]/15 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 block">
              Top Active Priority
            </span>
            <p className="text-2xl font-mono font-bold text-[#172B15] pt-1">
              {highestPriority}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-neutral-100 text-neutral-700 flex items-center justify-center">
            <Layers className="w-5 h-5" />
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
            placeholder="Filter by headline, copy, or type..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs text-[#172B15] focus:outline-none focus:border-[#639E1F]"
          />
        </div>

        <div className="flex items-center space-x-2">
          {(["ALL", "ACTIVE", "INACTIVE"] as StatusFilter[]).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setStatusFilter(tab);
                setPage(1);
              }}
              className={`px-3.5 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all ${
                statusFilter === tab
                  ? "bg-[#2D5A1E] text-white shadow-sm"
                  : "bg-[#FAFAF7] text-neutral-600 border border-neutral-200 hover:border-[#639E1F]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Error State */}
      {error && !loading && (
        <div className="p-5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Announcements Table */}
      <div className="bg-white rounded-3xl border border-[#2D5A1E]/15 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-7 h-7 text-[#2D5A1E] animate-spin" />
            <span className="text-xs font-bold uppercase tracking-widest text-neutral-400">
              Loading Broadcast Roster...
            </span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <Megaphone className="w-8 h-8 text-neutral-300 mx-auto" />
            <p className="text-xs font-medium text-neutral-500">
              No announcements found for this filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#172B15] min-w-[820px]">
              <thead className="bg-[#FAFAF7] border-b border-neutral-200/80 text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                <tr>
                  <th className="py-3.5 px-6">Announcement</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4 text-center">Priority</th>
                  <th className="py-3.5 px-4">Schedule Window</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredItems.map((item) => (
                  <tr
                    key={item.public_id}
                    className="hover:bg-[#F2F8ED]/30 transition-colors"
                  >
                    {/* Headline, Message & Optional CTA */}
                    <td className="py-4 px-6 max-w-sm space-y-1">
                      <div className="font-semibold text-[#172B15] text-sm">
                        {item.title}
                      </div>
                      <p className="text-neutral-500 text-[11px] line-clamp-2">
                        {item.message}
                      </p>
                      {item.button_text && item.button_url && (
                        <a
                          href={item.button_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center space-x-1 text-[10px] font-bold text-[#2D5A1E] hover:underline pt-0.5"
                        >
                          <span>CTA: {item.button_text}</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      )}
                    </td>

                    {/* Type Badge */}
                    <td className="py-4 px-4 align-middle">
                      <AnnouncementTypeBadge type={item.announcement_type} />
                    </td>

                    {/* Priority */}
                    <td className="py-4 px-4 text-center align-middle">
                      <span className="inline-block px-2.5 py-1 rounded-lg bg-neutral-100 font-mono font-bold text-[11px] text-[#172B15]">
                        {item.priority}
                      </span>
                    </td>

                    {/* Schedule Window */}
                    <td className="py-4 px-4 align-middle font-mono text-[11px] text-neutral-500">
                      {!item.start_at && !item.end_at ? (
                        <span className="text-neutral-400">Always On</span>
                      ) : (
                        <div className="space-y-0.5">
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-3 h-3 text-[#639E1F]" />
                            <span>
                              {item.start_at
                                ? new Date(item.start_at).toLocaleDateString("en-IN", {
                                    day: "2-digit",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })
                                : "Immediate"}
                            </span>
                          </div>
                          <div className="text-[10px] text-neutral-400 pl-4">
                            →{" "}
                            {item.end_at
                              ? new Date(item.end_at).toLocaleDateString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : "No Expiry"}
                          </div>
                        </div>
                      )}
                    </td>

                    {/* Instant Status Toggle */}
                    <td className="py-4 px-4 text-center align-middle">
                      <button
                        type="button"
                        disabled={togglingId === item.public_id}
                        onClick={() => handleToggleStatus(item)}
                        className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${
                          item.is_active
                            ? "bg-[#8CC63F]/20 text-[#2D5A1E] border border-[#8CC63F]/40 hover:bg-[#8CC63F]/30"
                            : "bg-neutral-100 text-neutral-400 border border-neutral-200 hover:bg-neutral-200"
                        }`}
                      >
                        {togglingId === item.public_id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              item.is_active ? "bg-[#2D5A1E]" : "bg-neutral-400"
                            }`}
                          />
                        )}
                        <span>{item.is_active ? "Active" : "Inactive"}</span>
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right align-middle space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(item);
                          setFormModalOpen(true);
                        }}
                        className="inline-flex items-center justify-center p-2 rounded-xl bg-[#FAFAF7] border border-neutral-200 text-neutral-700 hover:border-[#2D5A1E] hover:text-[#2D5A1E] transition-all"
                        title="Edit Announcement"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingItem(item)}
                        className="inline-flex items-center justify-center p-2 rounded-xl bg-red-50/70 border border-red-100 text-red-600 hover:bg-red-100 transition-all"
                        title="Delete Announcement"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-neutral-100 text-xs">
            <span className="text-neutral-500">
              Page {page} of {totalPages} ({total} total)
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

      {/* Modals */}
      <AnnouncementFormModal
        isOpen={formModalOpen}
        editingItem={editingItem}
        onClose={() => setFormModalOpen(false)}
        onSaved={handleSaved}
      />

      <DeleteAnnouncementModal
        item={deletingItem}
        onClose={() => setDeletingItem(null)}
        onDeleted={handleDeleted}
      />
    </div>
  );
}