
import api from "@/lib/api";

import type {
  JournalArticle,
  JournalArticleListResponse,
  JournalCategoriesResponse,
  JournalCategory,
  JournalContentType,
} from "@/lib/journal/types";

export type JournalStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface JournalAdminArticleResponse {
  success: boolean;
  article: JournalArticle;
  message?: string;
}

export interface JournalAdminListParams {
  page?: number;
  limit?: number;
  status?: JournalStatus;
  contentType?: JournalContentType;
  q?: string;
}

export interface JournalCreatePayload {
  title: string;
  content: string;
  slug?: string;
  contentType?: JournalContentType;
  categoryId?: string | null;
  excerpt?: string | null;
  tags?: string[];
  featuredImage?: string | null;
  authorName?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  focusKeyword?: string | null;
  secondaryKeywords?: string[];
  edition?: string | null;
  country?: string | null;
  researchDate?: string | null;
  isFeatured?: boolean;
}

export type JournalUpdatePayload = Partial<JournalCreatePayload>;

export interface JournalActionResponse {
  success: boolean;
  message: string;
}

export interface JournalCategoryPayload {
  name: string;
  description?: string | null;
}

const BASE = "/journal/admin";

export const JournalAdminAPI = {
  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append("image", file);

    return api.post<{
      success: boolean;
      message: string;
      image: {
        url: string;
        format: string;
        width: number;
        height: number;
      };
    }>(`${BASE}/upload-image`, formData);
  },

  listArticles: (params: JournalAdminListParams = {}) =>
    api.get<JournalArticleListResponse>(`${BASE}/articles`, { params }),

  getArticle: (id: string) =>
    api.get<JournalAdminArticleResponse>(
      `${BASE}/articles/${encodeURIComponent(id)}`
    ),

  createArticle: (payload: JournalCreatePayload) =>
    api.post<{
      success: boolean;
      message: string;
      article: JournalArticle;
    }>(`${BASE}/articles`, payload),

  updateArticle: (id: string, payload: JournalUpdatePayload) =>
    api.patch<{
      success: boolean;
      message: string;
      article: JournalArticle;
    }>(`${BASE}/articles/${encodeURIComponent(id)}`, payload),

  publishArticle: (id: string, republishAsNew = false) =>
    api.patch<{
      success: boolean;
      message: string;
      article: JournalArticle;
    }>(
      `${BASE}/articles/${encodeURIComponent(id)}/publish`,
      republishAsNew ? { republishAsNew: true } : {}
    ),

  archiveArticle: (id: string) =>
    api.patch<JournalActionResponse>(
      `${BASE}/articles/${encodeURIComponent(id)}/archive`
    ),

  deleteArticle: (id: string) =>
    api.delete<JournalActionResponse>(
      `${BASE}/articles/${encodeURIComponent(id)}`
    ),

  listCategories: () =>
    api.get<JournalCategoriesResponse>(`${BASE}/categories`),

  createCategory: (payload: JournalCategoryPayload) =>
    api.post<{
      success: boolean;
      message: string;
      category: JournalCategory;
    }>(`${BASE}/categories`, payload),

  updateCategory: (id: string, payload: Partial<JournalCategoryPayload>) =>
    api.patch<{
      success: boolean;
      message: string;
      category: JournalCategory;
    }>(`${BASE}/categories/${encodeURIComponent(id)}`, payload),

  deleteCategory: (id: string) =>
    api.delete<JournalActionResponse>(
      `${BASE}/categories/${encodeURIComponent(id)}`
    ),
};
