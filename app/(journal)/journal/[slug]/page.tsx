import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { getJournalArticle } from "@/lib/journal/api";
import { sanitizeJournalHtml } from "@/lib/journal/sanitize";

const SITE_URL = "https://nexa.com.ng";

const ALLOWED_IMAGE_HOSTS = new Set([
  "res.cloudinary.com",
  "images.unsplash.com",
  "cdn.nexa.com.ng",
  "thetechtrep.com",
  "www.thetechtrep.com",
]);

interface ArticlePageProps {
  params: Promise<{
    slug: string;
  }>;
}

function getSafeImageUrl(value: string | null): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);

    if (
      url.protocol !== "https:" ||
      !ALLOWED_IMAGE_HOSTS.has(url.hostname)
    ) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

function formatPublishedDate(value: string | null): string | null {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Lagos",
  }).format(date);
}

function getContentTypeLabel(contentType: string): string {
  switch (contentType) {
    case "GUIDE":
      return "Guide";
    case "UPDATE":
      return "Update";
    case "ANNOUNCEMENT":
      return "Announcement";
    default:
      return "Article";
  }
}

function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await getJournalArticle(slug);

  if (!result) {
    return {
      title: "Article Not Found",
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  if (result.type === "redirect") {
    return {
      title: "Article Moved",
      alternates: {
        canonical: `${SITE_URL}/journal/${encodeURIComponent(
          result.redirectTo
        )}`,
      },
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  const article = result.article;

  const title = article.seoTitle?.trim() || article.title;
  const description =
    article.seoDescription?.trim() ||
    article.excerpt ||
    `Read ${article.title} on Nexa Events Journal.`;

  const canonicalUrl = `${SITE_URL}/journal/${article.slug}`;
  const imageUrl = getSafeImageUrl(article.featuredImage);

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "article",
      siteName: "Nexa Events Journal",
      title,
      description,
      url: canonicalUrl,
      locale: "en_NG",
      publishedTime: article.publishedAt ?? undefined,
      modifiedTime: article.updatedAt,
      authors: article.authorName ? [article.authorName] : undefined,
      images: imageUrl
        ? [
            {
              url: imageUrl,
              alt: article.title,
            },
          ]
        : undefined,
    },
    twitter: {
      card: imageUrl ? "summary_large_image" : "summary",
      title,
      description,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}

export default async function JournalArticlePage({
  params,
}: ArticlePageProps) {
  const { slug } = await params;
  const result = await getJournalArticle(slug);

  if (!result) {
    notFound();
  }

  if (result.type === "redirect") {
    redirect(`/journal/${encodeURIComponent(result.redirectTo)}`);
  }

  const article = result.article;

  const imageUrl = getSafeImageUrl(article.featuredImage);
  const publishedDate = formatPublishedDate(
    article.publishedAt ?? article.createdAt
  );

  const canonicalUrl = `${SITE_URL}/journal/${article.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description:
      article.seoDescription ||
      article.excerpt ||
      `Read ${article.title} on Nexa Events Journal.`,
    url: canonicalUrl,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    datePublished: article.publishedAt ?? article.createdAt,
    dateModified: article.updatedAt,
    author: {
      "@type": "Person",
      name: article.authorName || "Nexa Editorial Team",
    },
    publisher: {
      "@type": "Organization",
      name: "Nexa Events Journal",
      url: SITE_URL,
    },
    image: imageUrl ? [imageUrl] : undefined,
    articleSection: article.category?.name,
    keywords: article.tags.length > 0 ? article.tags.join(", ") : undefined,
  };

  const sanitizedContent = sanitizeJournalHtml(article.content);

  return (
    <article className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(jsonLd),
        }}
      />

      {/* Breadcrumb navigation */}
      <div className="border-b border-gray-100">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-gray-500"
          >
            <Link
              href="/journal"
              className="transition hover:text-[#39358c]"
            >
              Journal
            </Link>

            <span aria-hidden="true">/</span>

            {article.category && (
              <>
                <Link
                  href={`/journal/category/${article.category.slug}`}
                  className="transition hover:text-[#39358c]"
                >
                  {article.category.name}
                </Link>

                <span aria-hidden="true">/</span>
              </>
            )}

            <span className="font-medium text-gray-800">
              {article.title}
            </span>
          </nav>
        </div>
      </div>

      {/* Article heading */}
      <header className="mx-auto max-w-4xl px-4 pb-10 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pt-20">
        {article.category && (
          <Link
            href={`/journal/category/${article.category.slug}`}
            className="inline-flex rounded-full bg-[#f0efff] px-4 py-2 text-xs font-bold text-[#39358c] transition hover:bg-[#e5e3ff]"
          >
            {article.category.name}
          </Link>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-gray-500">
          <span>{getContentTypeLabel(article.contentType)}</span>

          {publishedDate && (
            <>
              <span aria-hidden="true">·</span>
              <time dateTime={article.publishedAt ?? article.createdAt}>
                {publishedDate}
              </time>
            </>
          )}

          {article.authorName && (
            <>
              <span aria-hidden="true">·</span>
              <span>By {article.authorName}</span>
            </>
          )}
        </div>

        <h1 className="mt-6 text-3xl font-bold leading-tight tracking-tight text-[#17172b] sm:text-4xl lg:text-5xl">
          {article.title}
        </h1>

        {article.excerpt && (
          <p className="mt-6 text-lg leading-8 text-gray-600 sm:text-xl">
            {article.excerpt}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-gray-500">
          <span>Published by Nexa Events Journal</span>

          {article.isFeatured && (
            <span className="rounded-full bg-[#f0efff] px-3 py-1 text-xs font-semibold text-[#39358c]">
              Featured
            </span>
          )}
        </div>
      </header>

      {/* Featured image */}
      {imageUrl && (
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-gray-100">
            <Image
              src={imageUrl}
              alt={article.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 1152px"
              className="object-cover"
            />
          </div>
        </div>
      )}

      {/* Article content */}
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {sanitizedContent ? (
          <div
            className="journal-article-content"
            dangerouslySetInnerHTML={{
              __html: sanitizedContent,
            }}
          />
        ) : (
          <p className="text-gray-500">
            This article does not have any published content yet.
          </p>
        )}

        {/* Article tags */}
        {article.tags.length > 0 && (
          <div className="mt-12 border-t border-gray-200 pt-8">
            <h2 className="text-sm font-bold text-gray-900">
              Topics covered
            </h2>

            <div className="mt-4 flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-gray-100 px-4 py-2 text-xs font-medium text-gray-600"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Return navigation */}
        <div className="mt-14 flex flex-col gap-5 rounded-2xl bg-[#f7f6ff] p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#39358c]">
              Keep exploring
            </p>

            <h2 className="mt-2 text-xl font-bold text-[#17172b]">
              Discover more stories and experiences.
            </h2>
          </div>

          <Link
            href="/journal"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#39358c] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#29256c]"
          >
            Back to Journal
          </Link>
        </div>
      </div>
    </article>
  );
}
