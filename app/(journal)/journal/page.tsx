import Link from "next/link";

import ArticleCard from "@/components/journal/ArticleCard";
import { getJournalArticles } from "@/lib/journal/api";

const editorialCategories = [
  {
    name: "Event Guides",
    slug: "event-guides",
    description:
      "Discover events, explore destinations and find practical guidance for memorable experiences.",
    number: "01",
  },
  {
    name: "Culture & Heritage",
    slug: "culture-heritage",
    description:
      "Explore Nigeria's festivals, traditions, history, people and cultural destinations.",
    number: "02",
  },
  {
    name: "Industry Insights",
    slug: "industry-insights",
    description:
      "Perspectives on entertainment, events, technology and the creative economy.",
    number: "03",
  },
  {
    name: "Event Previews",
    slug: "event-previews",
    description:
      "Get informed about upcoming concerts, festivals, conferences and experiences.",
    number: "04",
  },
  {
    name: "Event Recaps",
    slug: "event-recaps",
    description:
      "Revisit memorable gatherings through highlights, reviews and stories.",
    number: "05",
  },
];

export default async function JournalHomePage() {
  const [latestResult, featuredResult] = await Promise.all([
    getJournalArticles({
      page: 1,
      limit: 7,
      sort: "newest",
    }),
    getJournalArticles({
      page: 1,
      limit: 1,
      featured: true,
      sort: "newest",
    }),
  ]);

  const latestArticles =
    latestResult?.success && Array.isArray(latestResult.articles)
      ? latestResult.articles
      : [];

  const featuredArticles =
    featuredResult?.success && Array.isArray(featuredResult.articles)
      ? featuredResult.articles
      : [];

  const leadArticle =
    featuredArticles[0] ??
    latestArticles.find((article) => article.isFeatured) ??
    latestArticles[0] ??
    null;

  const remainingArticles = latestArticles
    .filter((article) => article.id !== leadArticle?.id)
    .slice(0, 6);

  const hasArticles = Boolean(leadArticle);

  const journalAvailable =
    latestResult?.success === true &&
    featuredResult?.success === true;

  return (
    <div className="bg-white">
      {/* Editorial introduction */}
      <section className="border-b border-gray-200 bg-[#faf9ff]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="max-w-4xl">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#39358c]">
              Culture · Events · Experiences
            </p>

            <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-[#17172b] sm:text-5xl lg:text-7xl">
              Stories that bring us together.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-gray-600 sm:text-lg">
              Discover the people, places, traditions and experiences
              shaping Nigeria&apos;s cultural and events landscape.
              From timeless heritage to the events creating tomorrow&apos;s
              memories, explore the stories behind the experiences.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#latest-stories"
                className="inline-flex items-center justify-center rounded-full bg-[#39358c] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#29256c]"
              >
                Explore the Journal
              </a>

              <Link
                href="/events"
                className="inline-flex items-center justify-center rounded-full border border-gray-300 bg-white px-7 py-3.5 text-sm font-semibold text-[#39358c] transition hover:border-[#39358c]"
              >
                Discover Events
              </Link>
            </div>
          </div>

          <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-gray-200 pt-6 text-xs font-semibold uppercase tracking-wider text-gray-500">
            <span>Nigerian Culture</span>
            <span>Festivals & Traditions</span>
            <span>Events & Entertainment</span>
            <span>Industry Perspectives</span>
          </div>
        </div>
      </section>

      {/* Featured story */}
      {hasArticles && leadArticle && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#39358c]">
                {leadArticle.isFeatured ? "Editor's selection" : "The latest"}
              </p>

              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#17172b] sm:text-3xl">
                Featured Story
              </h2>
            </div>
           
          </div>

          <ArticleCard article={leadArticle} featured />
        </section>
      )}

      {/* Latest stories */}
      <section
        id="latest-stories"
        className="border-y border-gray-200 bg-[#fafafa]"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#39358c]">
                Fresh perspectives
              </p>

              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#17172b]">
                Latest Stories
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-gray-600">
                The latest stories, insights and guides from across
                Nigeria&apos;s cultural and events landscape.
              </p>
            </div>
            
          </div>

          {remainingArticles.length > 0 ? (
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {remainingArticles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          ) : !hasArticles && journalAvailable ? (
            <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center sm:px-12">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#39358c]">
                A new publication
              </p>

              <h3 className="mt-4 text-2xl font-bold tracking-tight text-[#17172b] sm:text-3xl">
                Something worth reading is taking shape.
              </h3>

              <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-600 sm:text-base">
                We&apos;re building a publication dedicated to Nigerian
                culture, heritage, events and the experiences that connect
                people. Our stories and guides will appear here as they
                are published.
              </p>

              <Link
                href="/events"
                className="mt-8 inline-flex rounded-full bg-[#39358c] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#29256c]"
              >
                Explore Nexa Events
              </Link>
            </div>
            ) : !journalAvailable ? (
  <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center sm:px-12">
    <h3 className="text-xl font-bold text-[#17172b]">
      Stories are temporarily unavailable.
    </h3>
    <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-gray-600">
      We're having trouble loading the Journal right now. Please
      check back shortly.
    </p>
  </div>
          ) : null}
        </div>
      </section>

      {/* Editorial categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#39358c]">
            Explore our coverage
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#17172b] sm:text-4xl">
            Stories across five perspectives.
          </h2>

          <p className="mt-4 text-sm leading-7 text-gray-600 sm:text-base">
            From practical event guides to the traditions that define
            communities, explore the subjects and experiences that matter.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {editorialCategories.map((category) => (
            <Link
              key={category.slug}
              href={`/journal/category/${category.slug}`}
              className="group border-t border-gray-200 py-7 transition hover:border-[#39358c]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-widest text-[#39358c]">
                  {category.number}
                </span>

                <span className="text-xl text-gray-400 transition group-hover:translate-x-1 group-hover:text-[#39358c]">
                  →
                </span>
              </div>

              <h3 className="mt-5 text-xl font-bold tracking-tight text-[#17172b] transition group-hover:text-[#39358c]">
                {category.name}
              </h3>

              <p className="mt-3 text-sm leading-7 text-gray-600">
                {category.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Events marketplace promotion */}
      <section className="bg-[#17172b]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:px-8 lg:py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#aaa5ff]">
              Beyond the stories
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Be part of the experiences.
            </h2>

            <p className="mt-4 text-sm leading-7 text-gray-300 sm:text-base">
              Discover events, find experiences and connect with the
              moments happening around you through Nexa Events.
            </p>
          </div>

          <Link
            href="/events"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-white px-7 py-3.5 text-sm font-bold text-[#39358c] transition hover:bg-[#eae9ff]"
          >
            Discover Events <span className="ml-2">→</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
