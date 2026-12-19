import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import ArticleCard from "@/components/journal/ArticleCard";
import { getJournalArticles } from "@/lib/journal/api";

const SITE_URL = "https://nexa.com.ng";
const PAGE_SIZE = 12;

const editorialCategories = {
  "event-guides": {
    name: "Event Guides",
    description:
      "Discover events, explore destinations and find practical guidance for memorable experiences.",
    introduction:
      "Find practical advice, useful recommendations and inspiration for discovering events, planning experiences and making the most of every occasion.",
  },
  "culture-heritage": {
    name: "Culture & Heritage",
    description:
      "Explore Nigeria's festivals, traditions, history, people and cultural destinations.",
    introduction:
      "Discover the traditions, festivals, historical landmarks, people and cultural experiences that shape Nigeria and its communities.",
  },
  "industry-insights": {
    name: "Industry Insights",
    description:
      "Perspectives on entertainment, events, technology and the creative economy.",
    introduction:
      "Explore ideas, developments and perspectives shaping Nigeria's events, entertainment, technology and creative industries.",
  },
  "event-previews": {
    name: "Event Previews",
    description:
      "Get informed about upcoming concerts, festivals, conferences and experiences.",
    introduction:
      "Explore previews of upcoming concerts, festivals, conferences and other experiences worth looking forward to.",
  },
  "event-recaps": {
    name: "Event Recaps",
    description:
      "Revisit memorable gatherings through highlights, reviews and stories.",
    introduction:
      "Relive memorable gatherings through event highlights, reviews, photographs and stories about the experiences that brought people together.",
  },
} as const;

type CategorySlug = keyof typeof editorialCategories;

interface CategoryPageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{
    page?: string | string[];
  }>;
}

function getCategory(slug: string) {
  if (
    !Object.prototype.hasOwnProperty.call(editorialCategories, slug)
  ) {
    return null;
  }

  return editorialCategories[slug as CategorySlug];
}

function getPageNumber(value: string | string[] | undefined): number {
  const rawValue = Array.isArray(value) ? value[0] : value;

  if (!rawValue || !/^\d+$/.test(rawValue)) {
    return 1;
  }

  const page = Number(rawValue);

  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);

  if (!category) {
    return {
      title: "Category Not Found",
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  const title = `${category.name} | Nexa Events Journal`;
  const description = category.description;
  const canonicalUrl = `${SITE_URL}/journal/category/${slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      siteName: "Nexa Events Journal",
      title,
      description,
      url: canonicalUrl,
      locale: "en_NG",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default async function JournalCategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const [{ slug }, query] = await Promise.all([
    params,
    searchParams,
  ]);

  const category = getCategory(slug);

  if (!category) {
    notFound();
  }

  const currentPage = getPageNumber(query.page);

  const result = await getJournalArticles({
    page: currentPage,
    limit: PAGE_SIZE,
    category: slug,
    sort: "newest",
  });

  const requestSucceeded = result?.success === true;
  const articles =
    requestSucceeded && Array.isArray(result.articles)
      ? result.articles
      : [];

  const pagination = result?.pagination;
  const totalPages =
    pagination && Number.isSafeInteger(pagination.totalPages)
      ? Math.max(0, pagination.totalPages)
      : 0;

  const totalArticles =
    pagination && Number.isSafeInteger(pagination.total)
      ? pagination.total
      : 0;

  function getPageUrl(page: number) {
    const base = `/journal/category/${slug}`;

    return page <= 1 ? base : `${base}?page=${page}`;
  }

  return (
    <div className="bg-white">
      {/* Category introduction */}
      <section className="border-b border-gray-200 bg-[#faf9ff]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8 lg:py-20">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-gray-500"
          >
            <Link
              href="/journal"
              className="transition hover:text-[#39358c]"
            >
              Journal
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[#39358c]">
              {category.name}
            </span>
          </nav>

          <div className="mt-10 max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#39358c]">
              Explore our coverage
            </p>

            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-[#17172b] sm:text-5xl lg:text-6xl">
              {category.name}
            </h1>

            <p className="mt-6 text-base leading-8 text-gray-600 sm:text-lg">
              {category.introduction}
            </p>
          </div>

          <Link
            href="/journal"
            className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#39358c] transition hover:gap-3"
          >
            <span aria-hidden="true">←</span>
            Back to Journal
          </Link>
        </div>
      </section>

      {/* Category articles */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#39358c]">
              {requestSucceeded
                ? `${totalArticles} published ${totalArticles === 1 ? "story" : "stories"}`
                : "Nexa Events Journal"}
            </p>

            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#17172b] sm:text-3xl">
              Latest {category.name} Stories
            </h2>
          </div>

          <Link
            href="/events"
            className="text-sm font-semibold text-[#39358c] transition hover:underline"
          >
            Discover Events →
          </Link>
        </div>

        {requestSucceeded && articles.length > 0 ? (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        ) : requestSucceeded ? (
          <div className="rounded-2xl border border-gray-200 bg-[#fafafa] px-6 py-16 text-center sm:px-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#39358c]">
              {category.name}
            </p>

            <h3 className="mt-4 text-2xl font-bold tracking-tight text-[#17172b]">
              Stories are on their way.
            </h3>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-600 sm:text-base">
              We're preparing stories and guides for this section.
              Check back soon for new perspectives and experiences.
            </p>

            <Link
              href="/journal"
              className="mt-8 inline-flex rounded-full bg-[#39358c] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#29256c]"
            >
              Explore the Journal
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-gray-200 bg-[#fafafa] px-6 py-12 text-center">
            <h3 className="text-xl font-bold text-[#17172b]">
              Stories are temporarily unavailable.
            </h3>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-gray-600">
              We're having trouble loading this section right now.
              Please check back shortly.
            </p>
          </div>
        )}

        {/* Pagination */}
        {requestSucceeded && totalPages > 1 && (
          <nav
            aria-label="Category article pagination"
            className="mt-14 flex flex-wrap items-center justify-center gap-2"
          >
            {currentPage > 1 && (
              <Link
                href={getPageUrl(currentPage - 1)}
                rel="prev"
                className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-[#39358c] hover:text-[#39358c]"
              >
                Previous
              </Link>
            )}

            <span className="px-4 py-2.5 text-sm text-gray-500">
              Page {currentPage} of {totalPages}
            </span>

            {currentPage < totalPages && (
              <Link
                href={getPageUrl(currentPage + 1)}
                rel="next"
                className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-[#39358c] hover:text-[#39358c]"
              >
                Next
              </Link>
            )}
          </nav>
        )}
      </section>

      {/* Other editorial categories */}
      <section className="border-t border-gray-200 bg-[#fafafa]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-xl font-bold text-[#17172b]">
            Explore other topics
          </h2>

          <div className="mt-6 flex flex-wrap gap-3">
            {Object.entries(editorialCategories)
              .filter(([categorySlug]) => categorySlug !== slug)
              .map(([categorySlug, item]) => (
                <Link
                  key={categorySlug}
                  href={`/journal/category/${categorySlug}`}
                  className="rounded-full border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:border-[#39358c] hover:text-[#39358c]"
                >
                  {item.name}
                </Link>
              ))}
          </div>
        </div>
      </section>
    </div>
  );
}
