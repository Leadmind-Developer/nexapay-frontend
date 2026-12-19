
import type { MetadataRoute } from "next";

const baseUrl = "https://nexa.com.ng";

const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_BASE ||
  "https://api.nexa.com.ng/api"
).replace(/\/+$/, "");

interface PublicEvent {
  slug: string;
  updatedAt?: string;
  startAt?: string;
}

interface PublicJournalArticle {
  slug: string;
  publishedAt?: string;
  updatedAt?: string;
}

async function getEvents(): Promise<PublicEvent[]> {
  try {
    const res = await fetch(`${apiBaseUrl}/events/sitemap`, {
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      throw new Error(
        `Events sitemap API returned status ${res.status}`
      );
    }

    const data: unknown = await res.json();

    if (!Array.isArray(data)) {
      throw new Error(
        "Events sitemap API returned an unexpected response format"
      );
    }

    return data.filter(
      (event): event is PublicEvent =>
        event !== null &&
        typeof event === "object" &&
        typeof event.slug === "string" &&
        event.slug.trim().length > 0
    );
  } catch (error) {
    console.error("Sitemap: Failed to fetch published events:", error);
    return [];
  }
}

async function getJournalArticles(): Promise<PublicJournalArticle[]> {
  try {
    const res = await fetch(`${apiBaseUrl}/journal/sitemap`, {
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      throw new Error(
        `Journal sitemap API returned status ${res.status}`
      );
    }

    const data: unknown = await res.json();

    if (!Array.isArray(data)) {
      throw new Error(
        "Journal sitemap API returned an unexpected response format"
      );
    }

    return data.filter(
      (article): article is PublicJournalArticle =>
        article !== null &&
        typeof article === "object" &&
        typeof article.slug === "string" &&
        article.slug.trim().length > 0
    );
  } catch (error) {
    console.error(
      "Sitemap: Failed to fetch published Journal articles:",
      error
    );
    return [];
  }
}

function getValidDate(value?: string): Date | undefined {
  if (!value) return undefined;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? undefined : date;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [events, articles] = await Promise.all([
    getEvents(),
    getJournalArticles(),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/landing`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/faq`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/support`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/events`, changeFrequency: "daily", priority: 0.85 },
    { url: `${baseUrl}/journal`, changeFrequency: "daily", priority: 0.85 },
    {
      url: `${baseUrl}/privacy-policy`,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/terms`,
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];

  const eventPages: MetadataRoute.Sitemap = events.map((event) => {
    const lastModified = getValidDate(event.updatedAt || event.startAt);

    return {
      url: `${baseUrl}/events/${encodeURIComponent(event.slug)}`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: "daily",
      priority: 0.8,
    };
  });

  const journalPages: MetadataRoute.Sitemap = articles.map((article) => {
    const lastModified = getValidDate(
      article.updatedAt || article.publishedAt
    );

    return {
      url: `${baseUrl}/journal/${encodeURIComponent(article.slug)}`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: "weekly",
      priority: 0.75,
    };
  });

  return [...staticPages, ...eventPages, ...journalPages];
}
