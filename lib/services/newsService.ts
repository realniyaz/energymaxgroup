// lib/services/newsService.ts
import { apiClient } from "@/lib/api-client";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://energymax-backend.onrender.com";

/**
 * =========================================================
 * TYPES & SCHEMAS (Aligned with Backend Pydantic Schemas)
 * =========================================================
 */

export type NewsStatus = "draft" | "published" | "archived";

export interface NewsImageItem {
  public_id: string;
  image_url: string;
  alt_text: string | null;
  display_order: number;
  is_cover: boolean;
  is_active: boolean;
  created_at: string;
}

export interface NewsItem {
  public_id: string;
  title: string;
  slug: string;
  summary: string | null;
  content: string;
  status: NewsStatus;
  is_featured: boolean;
  is_active: boolean;
  seo_title: string | null;
  seo_description: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  images: NewsImageItem[];
}

export interface NewsListResponse {
  items: NewsItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface NewsCreatePayload {
  title: string;
  slug: string;
  summary?: string | null;
  content: string;
  status?: NewsStatus;
  is_featured?: boolean;
  seo_title?: string | null;
  seo_description?: string | null;
}

export interface NewsUpdatePayload {
  title?: string;
  slug?: string;
  summary?: string | null;
  content?: string;
  status?: NewsStatus;
  is_featured?: boolean;
  is_active?: boolean;
  seo_title?: string | null;
  seo_description?: string | null;
}

export interface GetAdminNewsParams {
  page?: number;
  page_size?: number;
  status?: NewsStatus | "";
  is_active?: boolean | null;
  is_featured?: boolean | null;
}

/**
 * =========================================================
 * HELPERS (Slug Generation, Cover Image Resolution & Cleanup)
 * =========================================================
 */

export function slugifyNewsTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function resolveNewsCoverImage(item: NewsItem): NewsImageItem | null {
  if (!Array.isArray(item.images) || item.images.length === 0) return null;
  const activeImages = item.images.filter((img) => img.is_active !== false);
  return (
    activeImages.find((img) => img.is_cover) ||
    activeImages[0] ||
    item.images[0] ||
    null
  );
}

function sanitizeNewsPayload<T extends NewsCreatePayload | NewsUpdatePayload>(
  raw: T
): T {
  const cleaned: Record<string, any> = { ...raw };

  if ("title" in cleaned && typeof cleaned.title === "string") {
    cleaned.title = cleaned.title.trim();
  }
  if ("slug" in cleaned && typeof cleaned.slug === "string") {
    cleaned.slug = slugifyNewsTitle(cleaned.slug);
  }
  if ("summary" in cleaned) {
    cleaned.summary = cleaned.summary?.trim() || null;
  }
  if ("seo_title" in cleaned) {
    cleaned.seo_title = cleaned.seo_title?.trim() || null;
  }
  if ("seo_description" in cleaned) {
    cleaned.seo_description = cleaned.seo_description?.trim() || null;
  }

  return cleaned as T;
}

/**
 * =========================================================
 * 1. ADMIN NEWS ENDPOINTS (Authenticated via apiClient)
 * =========================================================
 */

/**
 * GET /api/v1/admin/news
 * Permission: update_news
 */
export async function getAdminNewsList(
  params?: GetAdminNewsParams
): Promise<NewsListResponse> {
  const page = params?.page ?? 1;
  const pageSize = params?.page_size ?? 20;

  const res = await apiClient.get<NewsListResponse>("/api/v1/admin/news", {
    params: {
      page,
      page_size: pageSize,
      status: params?.status || undefined,
      is_active:
        typeof params?.is_active === "boolean" ? params.is_active : undefined,
      is_featured:
        typeof params?.is_featured === "boolean"
          ? params.is_featured
          : undefined,
    },
  });

  return {
    items: Array.isArray(res.data?.items) ? res.data.items : [],
    total: typeof res.data?.total === "number" ? res.data.total : 0,
    page: res.data?.page ?? page,
    page_size: res.data?.page_size ?? pageSize,
  };
}

/**
 * GET /api/v1/admin/news/{public_id}
 * Permission: update_news
 */
export async function getAdminNewsById(publicId: string): Promise<NewsItem> {
  if (!publicId) throw new Error("News public_id is required.");
  const res = await apiClient.get<NewsItem>(`/api/v1/admin/news/${publicId}`);
  return res.data;
}

/**
 * POST /api/v1/admin/news
 * Permission: create_news
 */
export async function createAdminNews(
  payload: NewsCreatePayload
): Promise<NewsItem> {
  const sanitized = sanitizeNewsPayload(payload);
  const res = await apiClient.post<NewsItem>("/api/v1/admin/news", sanitized);
  return res.data;
}

/**
 * PATCH /api/v1/admin/news/{public_id}
 * Permission: update_news
 */
export async function updateAdminNews(
  publicId: string,
  payload: NewsUpdatePayload
): Promise<NewsItem> {
  if (!publicId) throw new Error("News public_id is required.");
  const sanitized = sanitizeNewsPayload(payload);
  const res = await apiClient.patch<NewsItem>(
    `/api/v1/admin/news/${publicId}`,
    sanitized
  );
  return res.data;
}

/**
 * DELETE /api/v1/admin/news/{public_id}
 * Permission: delete_news (Soft-archives article on backend)
 */
export async function deleteAdminNews(publicId: string): Promise<void> {
  if (!publicId) throw new Error("News public_id is required.");
  await apiClient.delete(`/api/v1/admin/news/${publicId}`);
}

/**
 * POST /api/v1/admin/news/{public_id}/images
 * Permission: upload_news_image
 * Note: Do NOT manually set Content-Type header so Axios generates the multipart boundary.
 */
export async function uploadAdminNewsImage(
  publicId: string,
  file: File,
  options?: {
    alt_text?: string;
    display_order?: number;
    is_cover?: boolean;
  }
): Promise<NewsImageItem> {
  if (!publicId) throw new Error("News public_id is required.");

  const formData = new FormData();
  formData.append("file", file);
  if (options?.alt_text?.trim()) {
    formData.append("alt_text", options.alt_text.trim());
  }
  formData.append("display_order", String(options?.display_order ?? 0));
  formData.append("is_cover", options?.is_cover ? "true" : "false");

  const res = await apiClient.post<NewsImageItem>(
    `/api/v1/admin/news/${publicId}/images`,
    formData
  );
  return res.data;
}

/**
 * DELETE /api/v1/admin/news/images/{image_public_id}
 * Permission: delete_news
 */
export async function deleteAdminNewsImage(
  imagePublicId: string
): Promise<void> {
  if (!imagePublicId) throw new Error("News image public_id is required.");
  await apiClient.delete(`/api/v1/admin/news/images/${imagePublicId}`);
}

/**
 * =========================================================
 * 2. PUBLIC STOREFRONT ENDPOINTS (Unauthenticated / Guest Safe)
 * =========================================================
 */

/**
 * GET /api/v1/news
 * Returns paginated published & active news articles.
 */
export async function getPublicNewsList(
  page: number = 1,
  pageSize: number = 12
): Promise<NewsListResponse> {
  try {
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    });

    const res = await fetch(`${API_BASE_URL}/api/v1/news?${params.toString()}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return { items: [], total: 0, page, page_size: pageSize };
    }

    const data = await res.json();
    return {
      items: Array.isArray(data?.items) ? data.items : [],
      total: typeof data?.total === "number" ? data.total : 0,
      page: data?.page ?? page,
      page_size: data?.page_size ?? pageSize,
    };
  } catch {
    return { items: [], total: 0, page, page_size: pageSize };
  }
}

/**
 * GET /api/v1/news/{slug}
 * Returns a single published & active article by slug, or null if not found.
 */
export async function getPublicNewsBySlug(
  slug: string
): Promise<NewsItem | null> {
  if (!slug) return null;

  try {
    const res = await fetch(
      `${API_BASE_URL}/api/v1/news/${encodeURIComponent(slug)}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return null;
    }

    return await res.json();
  } catch {
    return null;
  }
}