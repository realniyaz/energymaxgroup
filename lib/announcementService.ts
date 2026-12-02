// lib/services/announcementService.ts
import { apiClient } from "@/lib/api-client";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://energymax-backend.onrender.com";

/**
 * =========================================================
 * TYPES & SCHEMAS (Aligned with Backend Pydantic Schemas)
 * =========================================================
 */

export type AnnouncementType = "INFO" | "SUCCESS" | "WARNING" | "PROMOTION";

export interface AnnouncementItem {
  public_id: string;
  title: string;
  message: string;
  announcement_type: AnnouncementType;
  image_url: string | null;
  button_text: string | null;
  button_url: string | null;
  priority: number;
  is_active: boolean;
  start_at: string | null;
  end_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AnnouncementListResponse {
  items: AnnouncementItem[];
  total: number;
}

export interface AnnouncementCreatePayload {
  title: string;
  message: string;
  announcement_type?: AnnouncementType;
  image_url?: string | null;
  button_text?: string | null;
  button_url?: string | null;
  priority?: number;
  is_active?: boolean;
  start_at?: string | null; // ISO-8601 UTC string
  end_at?: string | null;   // ISO-8601 UTC string
}

export interface AnnouncementUpdatePayload {
  title?: string;
  message?: string;
  announcement_type?: AnnouncementType;
  image_url?: string | null;
  button_text?: string | null;
  button_url?: string | null;
  priority?: number;
  is_active?: boolean;
  start_at?: string | null;
  end_at?: string | null;
}

export interface GetAdminAnnouncementsParams {
  page?: number;
  page_size?: number;
  is_active?: boolean | null;
}

/**
 * =========================================================
 * VALIDATION & PAYLOAD SANITIZATION HELPERS
 * =========================================================
 */

export function normalizeAnnouncementPayload<
  T extends AnnouncementCreatePayload | AnnouncementUpdatePayload
>(raw: T): T {
  const cleaned: Record<string, any> = { ...raw };

  // Convert empty strings to null for optional URL/CTA fields
  if ("image_url" in cleaned) {
    cleaned.image_url = cleaned.image_url?.trim() || null;
  }
  if ("button_text" in cleaned) {
    cleaned.button_text = cleaned.button_text?.trim() || null;
  }
  if ("button_url" in cleaned) {
    cleaned.button_url = cleaned.button_url?.trim() || null;
  }

  // Enforce paired CTA rule: both present or both null
  if (!cleaned.button_text && !cleaned.button_url) {
    cleaned.button_text = null;
    cleaned.button_url = null;
  } else if (Boolean(cleaned.button_text) !== Boolean(cleaned.button_url)) {
    throw new Error(
      "Button text and Button URL must be provided together."
    );
  }

  // Normalize datetime strings to ISO-8601 UTC if provided
  if ("start_at" in cleaned) {
    cleaned.start_at = cleaned.start_at
      ? new Date(cleaned.start_at).toISOString()
      : null;
  }
  if ("end_at" in cleaned) {
    cleaned.end_at = cleaned.end_at
      ? new Date(cleaned.end_at).toISOString()
      : null;
  }

  // Validate schedule order
  if (
    cleaned.start_at &&
    cleaned.end_at &&
    new Date(cleaned.end_at) <= new Date(cleaned.start_at)
  ) {
    throw new Error("End time must be strictly later than start time.");
  }

  // Clamp priority to 0 - 1000
  if (typeof cleaned.priority === "number") {
    cleaned.priority = Math.max(0, Math.min(1000, Math.round(cleaned.priority)));
  }

  return cleaned as T;
}

/**
 * =========================================================
 * 1. ADMIN ANNOUNCEMENT ENDPOINTS (Authenticated via apiClient)
 * =========================================================
 */

/**
 * GET /api/v1/admin/announcements
 * Permission: view_announcements
 */
export async function getAdminAnnouncements(
  params?: GetAdminAnnouncementsParams
): Promise<AnnouncementListResponse> {
  const res = await apiClient.get<AnnouncementListResponse>(
    "/api/v1/admin/announcements",
    {
      params: {
        page: params?.page ?? 1,
        page_size: params?.page_size ?? 20,
        is_active:
          typeof params?.is_active === "boolean"
            ? params.is_active
            : undefined,
      },
    }
  );

  return {
    items: Array.isArray(res.data?.items) ? res.data.items : [],
    total: typeof res.data?.total === "number" ? res.data.total : 0,
  };
}

/**
 * GET /api/v1/admin/announcements/{public_id}
 * Permission: view_announcements
 */
export async function getAdminAnnouncementById(
  publicId: string
): Promise<AnnouncementItem> {
  if (!publicId) throw new Error("Announcement public_id is required.");
  const res = await apiClient.get<AnnouncementItem>(
    `/api/v1/admin/announcements/${publicId}`
  );
  return res.data;
}

/**
 * POST /api/v1/admin/announcements
 * Permission: create_announcement
 */
export async function createAdminAnnouncement(
  payload: AnnouncementCreatePayload
): Promise<AnnouncementItem> {
  const sanitized = normalizeAnnouncementPayload(payload);
  const res = await apiClient.post<AnnouncementItem>(
    "/api/v1/admin/announcements",
    sanitized
  );
  return res.data;
}

/**
 * PATCH /api/v1/admin/announcements/{public_id}
 * Permission: update_announcement
 */
export async function updateAdminAnnouncement(
  publicId: string,
  payload: AnnouncementUpdatePayload
): Promise<AnnouncementItem> {
  if (!publicId) throw new Error("Announcement public_id is required.");
  const sanitized = normalizeAnnouncementPayload(payload);
  const res = await apiClient.patch<AnnouncementItem>(
    `/api/v1/admin/announcements/${publicId}`,
    sanitized
  );
  return res.data;
}

/**
 * PATCH /api/v1/admin/announcements/{public_id}/status
 * Permission: update_announcement
 */
export async function updateAdminAnnouncementStatus(
  publicId: string,
  isActive: boolean
): Promise<AnnouncementItem> {
  if (!publicId) throw new Error("Announcement public_id is required.");
  const res = await apiClient.patch<AnnouncementItem>(
    `/api/v1/admin/announcements/${publicId}/status`,
    { is_active: Boolean(isActive) }
  );
  return res.data;
}

/**
 * DELETE /api/v1/admin/announcements/{public_id}
 * Permission: delete_announcement
 */
export async function deleteAdminAnnouncement(publicId: string): Promise<void> {
  if (!publicId) throw new Error("Announcement public_id is required.");
  await apiClient.delete(`/api/v1/admin/announcements/${publicId}`);
}

/**
 * =========================================================
 * 2. PUBLIC STOREFRONT ENDPOINT (Unauthenticated / Guest Safe)
 * =========================================================
 */

/**
 * GET /api/v1/announcements/active
 * Returns eligible active announcements sorted by priority descending.
 * Uses unauthenticated fetch so storefront visitors never trigger admin 401 redirects.
 */
export async function getPublicActiveAnnouncements(): Promise<
  AnnouncementItem[]
> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/announcements/active`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return [];
    }

    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}