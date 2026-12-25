import Image from "next/image";
import Link from "next/link";

import type { JournalArticleSummary } from "@/lib/journal/types";

interface ArticleCardProps {
  article: JournalArticleSummary;
  featured?: boolean;
}

const ALLOWED_IMAGE_HOSTS = new Set([
  "res.cloudinary.com",
  "images.unsplash.com",
  "cdn.nexa.com.ng",
  "thetechtrep.com",
  "www.thetechtrep.com",
]);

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

export default function ArticleCard({
  article,
  featured = false,
}: ArticleCardProps) {
  const imageUrl = getSafeImageUrl(article.featuredImage);
  const publishedDate = formatPublishedDate(article.publishedAt);

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
        featured ? "lg:grid lg:grid-cols-2" : ""
      }`}
    >
      <Link
        href={`/journal/${article.slug}`}
        aria-label={`Read ${article.title}`}
        className={`relative block overflow-hidden bg-gradient-to-br from-[#39358c] to-[#17172b] ${
          featured ? "aspect-[16/10] lg:aspect-auto lg:min-h-[360px]" : "aspect-[16/10]"
        }`}
      >
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={article.title}
            fill
            sizes={
              featured
                ? "(max-width: 1024px) 100vw, 50vw"
                : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            }
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full min-h-full items-center justify-center p-8 text-center">
            <div>
              <span className="block text-xs font-bold uppercase tracking-[0.25em] text-[#c8c5ff]">
                Nexa Events Journal
              </span>
              <span className="mt-3 block text-2xl font-bold tracking-tight text-white">
                Stories that bring us together
              </span>
            </div>
          </div>
        )}

        {article.category && (
          <span className="absolute bottom-4 left-4 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#39358c] shadow-sm">
            {article.category.name}
          </span>
        )}
      </Link>

      <div
        className={`flex flex-1 flex-col p-5 sm:p-6 ${
          featured ? "lg:justify-center lg:p-9" : ""
        }`}
      >
        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
          {publishedDate && <time dateTime={article.publishedAt ?? undefined}>{publishedDate}</time>}

          {article.contentType === "GUIDE" && (
            <span className="font-semibold uppercase tracking-wider text-[#39358c]">
              Guide
            </span>
          )}

          {article.isFeatured && (
            <span className="font-semibold uppercase tracking-wider text-[#39358c]">
              Featured
            </span>
          )}
        </div>

        <h2
          className={`mt-3 font-bold leading-tight tracking-tight text-gray-900 transition group-hover:text-[#39358c] ${
            featured ? "text-2xl sm:text-3xl lg:text-4xl" : "text-xl"
          }`}
        >
          <Link href={`/journal/${article.slug}`}>
            {article.title}
          </Link>
        </h2>

        {article.excerpt && (
          <p
            className={`mt-3 leading-7 text-gray-600 ${
              featured ? "text-base sm:text-lg" : "text-sm"
            }`}
          >
            {article.excerpt}
          </p>
        )}

        {article.authorName && (
          <p className="mt-5 text-xs font-medium text-gray-500">
            By {article.authorName}
          </p>
        )}

        <Link
          href={`/journal/${article.slug}`}
          className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#39358c] transition hover:gap-3"
        >
          Read story <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
