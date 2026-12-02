// lib/services/galleryService.ts
import { apiClient } from "@/lib/api-client";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://energymax-backend.onrender.com";

/**
 * =========================================================
 * TYPES & SCHEMAS (Aligned with Backend Pydantic Schemas)
 * =========================================================
 */

export interface GalleryImageItem {
  public_id: string;
  image_url: string;
  caption: string | null;
  alt_text: string | null;
  display_order: number;
  is_cover: boolean;
  is_active: boolean;
  created_at: string;
}

export interface GalleryAlbumItem {
  public_id: string;
  title: string;
  slug: string;
  description: string | null;
  is_published: boolean;
  is_active: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface GalleryAlbumDetail extends GalleryAlbumItem {
  images: GalleryImageItem[];
}

export interface GalleryAlbumCreatePayload {
  title: string;
  slug: string;
  description?: string | null;
}

export interface GalleryAlbumUpdatePayload {
  title?: string;
  slug?: string;
  description?: string | null;
  is_published?: boolean;
  is_active?: boolean;
}

export interface GalleryImageUpdatePayload {
  caption?: string | null;
  alt_text?: string | null;
  display_order?: number;
  is_active?: boolean;
}

export interface GalleryImageListResponse {
  items: GalleryImageItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface GalleryBulkUploadResponse {
  uploaded: number;
  failed: number;
  items: GalleryImageItem[];
  errors: string[];
}

export interface GetAdminAlbumsParams {
  page?: number;
  page_size?: number;
  is_published?: boolean | null;
  is_active?: boolean | null;
}

/**
 * =========================================================
 * HELPERS (Slug Generation, Cover Resolution & Sanitization)
 * =========================================================
 */

export function slugifyAlbumTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function resolveAlbumCoverImage(
  images?: GalleryImageItem[]
): GalleryImageItem | null {
  if (!Array.isArray(images) || images.length === 0) return null;
  const activeImages = images.filter((img) => img.is_active !== false);
  return (
    activeImages.find((img) => img.is_cover) ||
    activeImages[0] ||
    images[0] ||
    null
  );
}

function sanitizeAlbumPayload<
  T extends GalleryAlbumCreatePayload | GalleryAlbumUpdatePayload
>(raw: T): T {
  const cleaned: Record<string, any> = { ...raw };

  if ("title" in cleaned && typeof cleaned.title === "string") {
    cleaned.title = cleaned.title.trim();
  }
  if ("slug" in cleaned && typeof cleaned.slug === "string") {
    cleaned.slug = slugifyAlbumTitle(cleaned.slug);
  }
  if ("description" in cleaned) {
    cleaned.description = cleaned.description?.trim() || null;
  }

  return cleaned as T;
}

/**
 * =========================================================
 * 1. ADMIN GALLERY ENDPOINTS (Authenticated via apiClient)
 * =========================================================
 */

/**
 * GET /api/v1/admin/gallery/albums
 * Permission: update_gallery
 * Note: Backend returns a plain array `list[GalleryAlbumResponse]`.
 */
export async function getAdminGalleryAlbums(
  params?: GetAdminAlbumsParams
): Promise<GalleryAlbumItem[]> {
  const res = await apiClient.get<GalleryAlbumItem[]>(
    "/api/v1/admin/gallery/albums",
    {
      params: {
        page: params?.page ?? 1,
        page_size: params?.page_size ?? 50,
        is_published:
          typeof params?.is_published === "boolean"
            ? params.is_published
            : undefined,
        is_active:
          typeof params?.is_active === "boolean"
            ? params.is_active
            : undefined,
      },
    }
  );

  return Array.isArray(res.data) ? res.data : [];
}

/**
 * POST /api/v1/admin/gallery/albums
 * Permission: create_gallery
 */
export async function createAdminGalleryAlbum(
  payload: GalleryAlbumCreatePayload
): Promise<GalleryAlbumItem> {
  const sanitized = sanitizeAlbumPayload(payload);
  const res = await apiClient.post<GalleryAlbumItem>(
    "/api/v1/admin/gallery/albums",
    sanitized
  );
  return res.data;
}

/**
 * GET /api/v1/admin/gallery/albums/{public_id}
 * Permission: update_gallery
 * Returns full album details including nested `images[]`.
 */
export async function getAdminGalleryAlbumDetail(
  publicId: string
): Promise<GalleryAlbumDetail> {
  if (!publicId) throw new Error("Gallery album public_id is required.");
  const res = await apiClient.get<GalleryAlbumDetail>(
    `/api/v1/admin/gallery/albums/${publicId}`
  );
  return {
    ...res.data,
    images: Array.isArray(res.data?.images) ? res.data.images : [],
  };
}

/**
 * PATCH /api/v1/admin/gallery/albums/{public_id}
 * Permission: update_gallery
 */
export async function updateAdminGalleryAlbum(
  publicId: string,
  payload: GalleryAlbumUpdatePayload
): Promise<GalleryAlbumItem> {
  if (!publicId) throw new Error("Gallery album public_id is required.");
  const sanitized = sanitizeAlbumPayload(payload);
  const res = await apiClient.patch<GalleryAlbumItem>(
    `/api/v1/admin/gallery/albums/${publicId}`,
    sanitized
  );
  return res.data;
}

/**
 * POST /api/v1/admin/gallery/albums/{public_id}/images
 * Permission: upload_gallery_image
 * Bulk uploads up to 10 files per request using field name `files`.
 */
export async function bulkUploadAdminGalleryImages(
  albumPublicId: string,
  files: File[]
): Promise<GalleryBulkUploadResponse> {
  if (!albumPublicId) throw new Error("Gallery album public_id is required.");
  if (!files || files.length === 0) {
    throw new Error("At least one image file is required.");
  }
  if (files.length > 10) {
    throw new Error("Maximum 10 images are allowed per upload batch.");
  }

  const formData = new FormData();
  files.forEach((file) => {
    formData.append("files", file);
  });

  // Omit explicit Content-Type header so Axios sets the multipart boundary automatically
  const res = await apiClient.post<GalleryBulkUploadResponse>(
    `/api/v1/admin/gallery/albums/${albumPublicId}/images`,
    formData
  );
  return res.data;
}

/**
 * GET /api/v1/admin/gallery/albums/{public_id}/images
 * Permission: update_gallery
 */
export async function getAdminGalleryAlbumImages(
  albumPublicId: string,
  page: number = 1,
  pageSize: number = 50
): Promise<GalleryImageListResponse> {
  if (!albumPublicId) throw new Error("Gallery album public_id is required.");

  const res = await apiClient.get<GalleryImageListResponse>(
    `/api/v1/admin/gallery/albums/${albumPublicId}/images`,
    {
      params: { page, page_size: pageSize },
    }
  );

  return {
    items: Array.isArray(res.data?.items) ? res.data.items : [],
    total: typeof res.data?.total === "number" ? res.data.total : 0,
    page: res.data?.page ?? page,
    page_size: res.data?.page_size ?? pageSize,
  };
}

/**
 * PATCH /api/v1/admin/gallery/images/{image_public_id}
 * Permission: update_gallery
 */
export async function updateAdminGalleryImage(
  imagePublicId: string,
  payload: GalleryImageUpdatePayload
): Promise<GalleryImageItem> {
  if (!imagePublicId) throw new Error("Gallery image public_id is required.");

  const cleaned: Record<string, any> = { ...payload };
  if ("caption" in cleaned) {
    cleaned.caption = cleaned.caption?.trim() || null;
  }
  if ("alt_text" in cleaned) {
    cleaned.alt_text = cleaned.alt_text?.trim() || null;
  }

  const res = await apiClient.patch<GalleryImageItem>(
    `/api/v1/admin/gallery/images/${imagePublicId}`,
    cleaned
  );
  return res.data;
}

/**
 * PATCH /api/v1/admin/gallery/images/{image_public_id}/cover
 * Permission: update_gallery
 * Clears previous album cover and sets this active image as cover.
 */
export async function setAdminGalleryCoverImage(
  imagePublicId: string
): Promise<GalleryImageItem> {
  if (!imagePublicId) throw new Error("Gallery image public_id is required.");
  const res = await apiClient.patch<GalleryImageItem>(
    `/api/v1/admin/gallery/images/${imagePublicId}/cover`
  );
  return res.data;
}

/**
 * DELETE /api/v1/admin/gallery/images/{image_public_id}
 * Permission: delete_gallery
 */
export async function deleteAdminGalleryImage(
  imagePublicId: string
): Promise<void> {
  if (!imagePublicId) throw new Error("Gallery image public_id is required.");
  await apiClient.delete(`/api/v1/admin/gallery/images/${imagePublicId}`);
}

/**
 * =========================================================
 * 2. PUBLIC STOREFRONT ENDPOINTS (Unauthenticated / Guest Safe)
 * =========================================================
 */

/**
 * GET /api/v1/gallery/albums
 * Returns published & active albums (`list[GalleryAlbumResponse]`).
 */
export async function getPublicGalleryAlbums(
  page: number = 1,
  pageSize: number = 20
): Promise<GalleryAlbumItem[]> {
  try {
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    });

    const res = await fetch(
      `${API_BASE_URL}/api/v1/gallery/albums?${params.toString()}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        cache: "no-store",
      }
    );

    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

/**
 * GET /api/v1/gallery/albums/{slug}
 * Returns published album detail with active `images[]`, or null if unavailable.
 */
export async function getPublicGalleryAlbumBySlug(
  slug: string
): Promise<GalleryAlbumDetail | null> {
  if (!slug) return null;

  try {
    const res = await fetch(
      `${API_BASE_URL}/api/v1/gallery/albums/${encodeURIComponent(slug)}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        cache: "no-store",
      }
    );

    if (!res.ok) return null;
    const data = await res.json();
    return {
      ...data,
      images: Array.isArray(data?.images) ? data.images : [],
    };
  } catch {
    return null;
  }
}

/**
 * GET /api/v1/gallery/albums/{slug}/images
 * Returns paginated active images for a published album.
 */
export async function getPublicGalleryAlbumImages(
  slug: string,
  page: number = 1,
  pageSize: number = 30
): Promise<GalleryImageListResponse> {
  try {
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    });

    const res = await fetch(
      `${API_BASE_URL}/api/v1/gallery/albums/${encodeURIComponent(
        slug
      )}/images?${params.toString()}`,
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