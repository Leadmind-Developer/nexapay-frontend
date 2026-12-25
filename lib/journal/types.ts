export type JournalContentType =
  | "ARTICLE"
  | "UPDATE"
  | "GUIDE"
  | "ANNOUNCEMENT";

export interface JournalCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  _count?: {
    journals: number;
  };
}

export interface JournalPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface JournalArticleSummary {
  id: string;
  title: string;
  excerpt: string | null;
  slug: string;
  contentType: JournalContentType;
  status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  categoryId: string | null;
  category: Pick<JournalCategory, "id" | "name" | "slug"> | null;
  tags: string[];
  featuredImage: string | null;
  authorName: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  focusKeyword: string | null;
  secondaryKeywords: string[];
  edition: string | null;
  country: string | null;
  researchDate: string | null;
  isFeatured: boolean;
  viewCount: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface JournalArticle extends JournalArticleSummary {
  content: string;
}

export interface JournalArticleListResponse {
  success: boolean;
  articles: JournalArticleSummary[];
  pagination: JournalPagination;
}

export type JournalArticleResponse =
  | {
      success: true;
      article: JournalArticle;
      redirectTo?: never;
    }
  | {
      success: true;
      redirectTo: string;
      article?: never;
    }
  | {
      success: false;
      message?: string;
    };

export type JournalArticleLookup =
  | { type: "article"; article: JournalArticle }
  | { type: "redirect"; redirectTo: string }
  | null;

export interface JournalCategoriesResponse {
  success: boolean;
  categories: JournalCategory[];
}

export interface JournalSitemapArticle {
  slug: string;
  publishedAt: string | null;
  updatedAt: string;
}

export interface JournalListParams {
  page?: number;
  limit?: number;
  category?: string;
  contentType?: JournalContentType;
  featured?: boolean;
  q?: string;
  sort?: "newest" | "oldest" | "popular";
}