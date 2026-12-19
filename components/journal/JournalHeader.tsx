"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

const categories = [
  { label: "Event Guides", href: "/journal/category/event-guides" },
  { label: "Culture & Heritage", href: "/journal/category/culture-heritage" },
  { label: "Industry Insights", href: "/journal/category/industry-insights" },
  { label: "Event Previews", href: "/journal/category/event-previews" },
  { label: "Event Recaps", href: "/journal/category/event-recaps" },
];

export default function JournalHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="w-full bg-white border-b border-gray-200">
      <div className="border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between">
          <p className="text-xs text-gray-500 tracking-wide">
            A publication by Nexa Events
          </p>

          <Link
            href="/events"
            className="text-xs font-semibold text-[#39358c] hover:text-[#28246b] transition"
          >
            Explore Events →
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="min-h-[88px] flex items-center justify-between gap-6">
          <Link
            href="/journal"
            aria-label="Nexa Events Journal homepage"
            className="flex items-center gap-3 shrink-0"
            onClick={closeMenu}
          >
            <Image
              src="/logo.png"
              alt="Nexa"
              width={180}
              height={38}
              priority
              className="w-[145px] sm:w-[165px] h-auto object-contain"
            />

            <span className="hidden sm:block border-l border-gray-300 pl-3">
              <span className="block text-sm font-bold tracking-[0.12em] text-gray-900">
                EVENTS
              </span>
              <span className="block text-xs tracking-[0.2em] text-[#39358c]">
                JOURNAL
              </span>
            </span>
          </Link>

          <Link
            href="/events"
            className="hidden lg:inline-flex items-center justify-center rounded-full bg-[#39358c] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2d296f] transition"
          >
            Discover Events
          </Link>

          <button
            type="button"
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-md border border-gray-200 text-gray-800 hover:bg-gray-50"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="journal-mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="text-2xl leading-none" aria-hidden="true">
              {menuOpen ? "×" : "☰"}
            </span>
          </button>
        </div>

        <nav
          aria-label="Journal categories"
          className="hidden lg:flex items-center gap-7 border-t border-gray-100 py-4"
        >
          <Link
            href="/journal"
            className="text-sm font-semibold text-[#39358c] hover:text-[#28246b] transition"
          >
            Home
          </Link>

          {categories.map((category) => (
            <Link
              key={category.href}
              href={category.href}
              className="text-sm font-medium text-gray-600 hover:text-[#39358c] transition whitespace-nowrap"
            >
              {category.label}
            </Link>
          ))}
        </nav>

        {menuOpen && (
          <nav
            id="journal-mobile-navigation"
            aria-label="Mobile journal navigation"
            className="lg:hidden border-t border-gray-100 py-4"
          >
            <div className="flex flex-col">
              <Link
                href="/journal"
                onClick={closeMenu}
                className="py-3 text-sm font-semibold text-[#39358c]"
              >
                Journal Home
              </Link>

              {categories.map((category) => (
                <Link
                  key={category.href}
                  href={category.href}
                  onClick={closeMenu}
                  className="border-t border-gray-100 py-3 text-sm text-gray-700 hover:text-[#39358c] transition"
                >
                  {category.label}
                </Link>
              ))}

              <Link
                href="/events"
                onClick={closeMenu}
                className="mt-3 rounded-lg bg-[#39358c] px-4 py-3 text-center text-sm font-semibold text-white hover:bg-[#2d296f] transition"
              >
                Discover Events
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
