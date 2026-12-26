
"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { JournalAdminAPI } from "@/lib/journal/admin-api";
import type {
  JournalArticleSummary,
  JournalContentType,
} from "@/lib/journal/types";
import type { JournalStatus } from "@/lib/journal/admin-api";

const PAGE_SIZE = 20;

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  });
}

function StatusLabel({ status }: { status?: JournalStatus }) {
  const styles: Record<string, string> = {
    DRAFT: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
    PUBLISHED: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
    ARCHIVED: "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
  };

  const label = status ?? "UNKNOWN";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
        styles[label] ?? "bg-gray-100 text-gray-600"
      }`}
    >
      {label}
    </span>
  );
}

export default function JournalAdminDashboard() {
  const [articles, setArticles] = useState<JournalArticleSummary[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [status, setStatus] = useState<JournalStatus | "">("");
  const [contentType, setContentType] = useState<JournalContentType | "">("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadArticles() {
      setLoading(true);
      setError("");

      try {
        const response = await JournalAdminAPI.listArticles({
          page,
          limit: PAGE_SIZE,
          status: status || undefined,
          contentType: contentType || undefined,
          q: search || undefined,
        });

        if (!active) return;

        setArticles(response.data.articles ?? []);
        setTotal(response.data.pagination.total ?? 0);
        setTotalPages(Math.max(1, response.data.pagination.totalPages ?? 1));
      } catch (err) {
        console.error("Failed to load Journal articles:", err);

        if (active) {
          setError("Unable to load articles. Please try again.");
          setArticles([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadArticles();

    return () => {
      active = false;
    };
  }, [page, status, contentType, search, refreshKey]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  async function handlePublish(article: JournalArticleSummary) {
    if (
      !window.confirm(
        `Publish "${article.title}"? It will become publicly visible.`
      )
    ) {
      return;
    }

    setBusyId(article.id);

    try {
      await JournalAdminAPI.publishArticle(article.id);
      setRefreshKey((value) => value + 1);
    } catch (err) {
      console.error("Failed to publish article:", err);
      window.alert("Unable to publish this article.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleArchive(article: JournalArticleSummary) {
    if (!window.confirm(`Archive "${article.title}"?`)) return;

    setBusyId(article.id);

    try {
      await JournalAdminAPI.archiveArticle(article.id);
      setRefreshKey((value) => value + 1);
    } catch (err) {
      console.error("Failed to archive article:", err);
      window.alert("Unable to archive this article.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(article: JournalArticleSummary) {
    if (
      !window.confirm(
        `Permanently delete "${article.title}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    setBusyId(article.id);

    try {
      await JournalAdminAPI.deleteArticle(article.id);
      setRefreshKey((value) => value + 1);
    } catch (err) {
      console.error("Failed to delete article:", err);
      window.alert("Unable to delete this article.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Articles
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {total} article{total === 1 ? "" : "s"} in your Journal
          </p>
        </div>

        <Link
          href="/admin/journal/new"
          className="rounded-lg bg-[#39358c] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
        >
          + Create article
        </Link>
      </div>

      <div className="mb-5 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
        <form
          onSubmit={handleSearch}
          className="flex flex-col gap-3 md:flex-row"
        >
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search article title or excerpt..."
            className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#39358c] dark:border-gray-700 dark:text-white"
          />

          <button
            type="submit"
            className="rounded-lg bg-[#39358c] px-5 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            Search
          </button>

          <button
            type="button"
            onClick={() => {
              setSearchInput("");
              setSearch("");
              setPage(1);
            }}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Clear
          </button>
        </form>

        <div className="mt-3 flex flex-wrap gap-3">
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as JournalStatus | "");
              setPage(1);
            }}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
          >
            <option value="">All statuses</option>
            <option value="DRAFT">Drafts</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          <select
            value={contentType}
            onChange={(event) => {
              setContentType(event.target.value as JournalContentType | "");
              setPage(1);
            }}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
          >
            <option value="">All content types</option>
            <option value="ARTICLE">Article</option>
            <option value="GUIDE">Guide</option>
            <option value="UPDATE">Update</option>
            <option value="ANNOUNCEMENT">Announcement</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
          <button
            onClick={() => setRefreshKey((value) => value + 1)}
            className="ml-2 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        {loading ? (
          <div className="p-12 text-center text-sm text-gray-500">
            Loading articles...
          </div>
        ) : articles.length === 0 ? (
          <div className="p-12 text-center">
            <h3 className="font-semibold text-gray-800 dark:text-white">
              No articles found
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Create your first Journal article or adjust your filters.
            </p>
            <Link
              href="/admin/journal/new"
              className="mt-4 inline-block font-semibold text-[#39358c] hover:underline"
            >
              Create an article
            </Link>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                  <tr>
                    <th className="px-5 py-4">Article</th>
                    <th className="px-4 py-4">Category</th>
                    <th className="px-4 py-4">Type</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-4 py-4">Published</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {articles.map((article) => (
                    <tr key={article.id}>
                      <td className="max-w-[280px] px-5 py-4">
                        <Link
                          href={
                            article.status === "PUBLISHED"
                              ? `/journal/${encodeURIComponent(article.slug)}`
                              : `/admin/journal/${article.id}/edit`
                            }
                            className="block w-full max-w-[280px] truncate font-semibold text-gray-900 hover:text-[#39358c]
                            hover:underline dark:text-white"
                            >
                            {article.title}
                        </Link>
                        <p className="mt-1 truncate text-xs text-gray-500">
                          /{article.slug}
                        </p>
                        {article.isFeatured && (
                          <span className="mt-1 inline-block text-xs font-semibold text-[#39358c]">
                            Featured
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-4 text-gray-600 dark:text-gray-300">
                        {article.category?.name ?? "Uncategorised"}
                      </td>

                      <td className="px-4 py-4 text-gray-600 dark:text-gray-300">
                        {article.contentType}
                      </td>

                      <td className="px-4 py-4">
                        <StatusLabel status={article.status} />
                      </td>

                      <td className="px-4 py-4 whitespace-nowrap text-gray-600 dark:text-gray-300">
                        {formatDate(article.publishedAt)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-wrap justify-end gap-2">
                          <Link
                            href={`/admin/journal/${article.id}/edit`}
                            className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                          >
                            Edit
                          </Link>

                          {article.status !== "PUBLISHED" && (
                            <button
                              disabled={busyId === article.id}
                              onClick={() => handlePublish(article)}
                              className="rounded-md bg-green-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-800 disabled:opacity-50"
                            >
                              Publish
                            </button>
                          )}

                          {article.status === "PUBLISHED" && (
                            <button
                              disabled={busyId === article.id}
                              onClick={() => handleArchive(article)}
                              className="rounded-md bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700 disabled:opacity-50"
                            >
                              Archive
                            </button>
                          )}

                          <button
                            disabled={busyId === article.id}
                            onClick={() => handleDelete(article)}
                            className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:hover:bg-red-950/30"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-5 py-4 dark:border-gray-800">
              <p className="text-sm text-gray-500">
                Page {page} of {totalPages} · {total} articles
              </p>

              <div className="flex gap-2">
                <button
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700"
                >
                  Previous
                </button>

                <button
                  disabled={page >= totalPages || loading}
                  onClick={() =>
                    setPage((value) => Math.min(totalPages, value + 1))
                  }
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
