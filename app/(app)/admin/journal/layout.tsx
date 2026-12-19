
import type { ReactNode } from "react";
import Link from "next/link";
import JournalAdminGuard from "@/components/journal/admin/JournalAdminGuard";

export default function JournalAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <JournalAdminGuard>
      <div className="min-h-screen bg-gray-50 px-4 py-6 dark:bg-gray-950 md:px-8">
        <div className="mx-auto max-w-7xl">
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-5 dark:border-gray-800">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#39358c]">
                Nexa Events Journal
              </p>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Editorial CMS
              </h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Manage articles, editorial categories and publications.
              </p>
            </div>

            <Link
              href="/journal"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              View public Journal ↗
            </Link>
          </header>

          <nav className="mb-6 flex flex-wrap gap-2">
            <Link
              href="/admin/journal"
              className="rounded-lg bg-[#39358c] px-4 py-2 text-sm font-medium text-white"
            >
              Articles
            </Link>

            <Link
              href="/admin/journal/new"
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              New article
            </Link>

            <Link
              href="/admin/journal/categories"
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              Categories
            </Link>
          </nav>

          <main>{children}</main>
        </div>
      </div>
    </JournalAdminGuard>
  );
}
