import { cache } from "react";

import type {
  JournalArticleListResponse,
  JournalArticleLookup,
  JournalArticleResponse,
  JournalCategoriesResponse,
  JournalListParams,
  JournalSitemapArticle,
} from "@/lib/journal/types";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE || "https://api.nexa.com.ng/api"
).replace(/\/+$/, "");

const JOURNAL_API = `${API_BASE}/journal`;

const DEFAULT_REVALIDATE = 300;

async function journalFetch<T>(
  path: string,
  options: {
    revalidate?: number;
  } = {}
): Promise<T | null> {
  try {
    const response = await fetch(`${JOURNAL_API}${path}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      next: {
        revalidate: options.revalidate ?? DEFAULT_REVALIDATE,
      },
    });

    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }

      console.error(
        `Journal API request failed: ${response.status} ${response.statusText}`
      );

      return null;
    }

    return (await response.json()) as T;
  } catch (error) {
    console.error("Journal API request error:", error);
    return null;
  }
}

export async function getJournalArticles(
  params: JournalListParams = {}
): Promise<JournalArticleListResponse | null> {
  const searchParams = new URLSearchParams();

  if (params.page !== undefined) {
    searchParams.set("page", String(params.page));
  }

  if (params.limit !== undefined) {
    searchParams.set("limit", String(params.limit));
  }

  if (params.category) {
    searchParams.set("category", params.category);
  }

  if (params.contentType) {
    searchParams.set("contentType", params.contentType);
  }

  if (params.featured !== undefined) {
    searchParams.set("featured", String(params.featured));
  }

  if (params.q?.trim()) {
    searchParams.set("q", params.q.trim());
  }

  if (params.sort) {
    searchParams.set("sort", params.sort);
  }

  const query = searchParams.toString();

  return journalFetch<JournalArticleListResponse>(
    query ? `?${query}` : ""
  );
}

export const getJournalArticle = cache(
  async (slug: string): Promise<JournalArticleLookup> => {
    if (!slug.trim()) {
      return null;
    }

    const result = await journalFetch<JournalArticleResponse>(
      `/${encodeURIComponent(slug)}`
    );

    if (!result?.success) {
      return null;
    }

    if (
      "redirectTo" in result &&
      typeof result.redirectTo === "string"
    ) {
      return {
        type: "redirect",
        redirectTo: result.redirectTo,
      };
    }

    if (result.article) {
      return {
        type: "article",
        article: result.article,
      };
    }

    return null;
  }
);

export const getJournalCategories = cache(
  async (): Promise<JournalCategoriesResponse | null> => {
    return journalFetch<JournalCategoriesResponse>("/categories");
  }
);

export const getJournalCategory = cache(
  async (slug: string) => {
    if (!slug.trim()) {
      return null;
    }

    const result = await getJournalCategories();

    if (!result?.success || !Array.isArray(result.categories)) {
      return null;
    }

    return (
      result.categories.find((category) => category.slug === slug) ?? null
    );
  }
);

export async function getJournalSitemap(): Promise<
  JournalSitemapArticle[]
> {
  const result = await journalFetch<JournalSitemapArticle[]>(
    "/sitemap",
    { revalidate: 3600 }
  );

  return Array.isArray(result) ? result : [];
}
