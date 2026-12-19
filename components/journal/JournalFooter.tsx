import Link from "next/link";

const categories = [
  { label: "Event Guides", href: "/journal/category/event-guides" },
  { label: "Culture & Heritage", href: "/journal/category/culture-heritage" },
  { label: "Industry Insights", href: "/journal/category/industry-insights" },
  { label: "Event Previews", href: "/journal/category/event-previews" },
  { label: "Event Recaps", href: "/journal/category/event-recaps" },
];

export default function JournalFooter() {
  return (
    <footer className="bg-[#17172b] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-2">
            <Link
              href="/journal"
              className="inline-block text-2xl font-bold tracking-tight"
            >
              NEXA <span className="text-[#aaa5ff]">EVENTS JOURNAL</span>
            </Link>

            <p className="mt-4 max-w-md text-sm leading-7 text-gray-300">
              Stories, guides and insights exploring Nigerian culture,
              festivals, events and the experiences that bring people together.
            </p>

            <Link
              href="/events"
              className="inline-flex mt-6 rounded-full bg-[#514bb0] px-5 py-3 text-sm font-semibold text-white hover:bg-[#625bd0] transition"
            >
              Discover Events
            </Link>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              Explore the Journal
            </h2>

            <ul className="mt-5 space-y-3">
              {categories.map((category) => (
                <li key={category.href}>
                  <Link
                    href={category.href}
                    className="text-sm text-gray-300 hover:text-white transition"
                  >
                    {category.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              Nexa
            </h2>

            <ul className="mt-5 space-y-3">
              <li>
                <Link
                  href="/"
                  className="text-sm text-gray-300 hover:text-white transition"
                >
                  Nexa Home
                </Link>
              </li>
              <li>
                <Link
                  href="/events"
                  className="text-sm text-gray-300 hover:text-white transition"
                >
                  Events Marketplace
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-sm text-gray-300 hover:text-white transition"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-sm text-gray-300 hover:text-white transition"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  href="/financial-disclosure"
                  className="text-sm text-gray-300 hover:text-white transition"
                >
                  Financial Disclosure
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/15 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} Nexa. All rights reserved.
          </p>

          <p className="text-xs text-gray-400">
            A publication by Nexa Events.
          </p>
        </div>
      </div>
    </footer>
  );
}
