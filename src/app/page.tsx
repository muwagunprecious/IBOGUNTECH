import Link from "next/link";
import { db, initDatabase } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { ArchivalFolderStack } from "@/components/ArchivalFolderStack";
import { BookCard } from "@/components/BookCard";
import { ArrowRight, Search } from "lucide-react";

export const dynamic = "force-dynamic";

interface BookRow {
  id: string;
  title: string;
  author: string;
  coverImage: string | null;
  categoryName: string;
  categorySlug: string;
  totalCopies: number;
  availableCopies: number;
}

function queryBooks(whereClause: string, orderClause: string, limit = 8) {
  const rows = db
    .prepare(
      `SELECT b.id, b.title, b.author, b.coverImage,
              c.name as categoryName, c.slug as categorySlug,
              (SELECT COUNT(*) FROM BookCopy bc WHERE bc.bookId = b.id) as totalCopies,
              (SELECT COUNT(*) FROM BookCopy bc WHERE bc.bookId = b.id AND bc.status = 'AVAILABLE') as availableCopies
       FROM Book b
       JOIN Category c ON b.categoryId = c.id
       WHERE b.isArchived = 0 ${whereClause}
       ORDER BY ${orderClause}
       LIMIT ?`
    )
    .all(limit) as unknown as BookRow[];

  return rows.map((r) => ({ ...r }));
}

export default async function LandingPage() {
  initDatabase();
  const user = await getCurrentUser();

  const stackBooks = queryBooks("", "b.borrowCount DESC", 8);
  const featuredBooks = queryBooks("AND b.featured = 1", "b.createdAt DESC", 4);

  const portalHref = user
    ? user.role === "STUDENT"
      ? "/student"
      : "/librarian"
    : "/login";

  return (
    <div className="min-h-screen bg-[#121212] text-[#FAF9F6]">
      {/* Minimalist Dark Archival Top Bar */}
      <header className="border-b border-[#262626] bg-[#121212]/95 sticky top-0 z-40 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between text-xs font-medium tracking-wide text-[#A3A3A3]">
          <div className="flex items-center gap-6">
            <Link href="/catalogue" className="hover:text-[#FAF9F6] transition-colors">
              Explore
            </Link>
            <Link href="/catalogue?sort=recent" className="hover:text-[#FAF9F6] transition-colors hidden sm:inline">
              New Arrivals
            </Link>
            <Link href="/catalogue?sort=most_borrowed" className="hover:text-[#FAF9F6] transition-colors hidden sm:inline">
              Collections
            </Link>
          </div>

          <div className="flex items-center gap-2 text-[#FAF9F6]">
            <Link href="/" className="flex h-8 w-8 items-center justify-center rounded-full border border-[#404040] font-display text-xs font-bold">
              OOU
            </Link>
            <Link
              href="/catalogue"
              className="hidden md:inline-flex items-center gap-1.5 text-[#A3A3A3] hover:text-[#FAF9F6] ml-3"
            >
              <Search className="h-3.5 w-3.5" />
              Search
            </Link>
          </div>

          <div className="flex items-center gap-5">
            {user ? (
              <Link
                href={portalHref}
                className="rounded-full bg-[#54212B] px-4 py-2 text-xs font-semibold text-[#FAF9F6] hover:bg-[#6E2C39] transition-colors"
              >
                Open Portal
              </Link>
            ) : (
              <>
                <Link href="/login" className="hover:text-[#FAF9F6] transition-colors">
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="rounded-full border border-[#404040] px-4 py-1.5 text-[#FAF9F6] hover:border-[#FAF9F6] transition-colors"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Editorial Header + Interactive Archival Folder Stack */}
      <section className="mx-auto max-w-7xl px-6 pt-14 pb-20">
        <div className="max-w-3xl mb-12">
          <p className="text-xs uppercase tracking-[0.2em] text-[#85817B] mb-3">
            Olabisi Onabanjo University • Digital Archive
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#FAF9F6]">
            Explore Beyond The Pages.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#A3A3A3] max-w-xl">
            Hover or select any archival folder below to inspect live library holdings, or enter
            the full collection.
          </p>
        </div>

        <ArchivalFolderStack books={stackBooks} />
      </section>

      {/* Featured Books Grid */}
      <section className="border-t border-[#262626] bg-[#161616]">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B4935A] mb-2">
                Curated Volumes
              </p>
              <h2 className="font-display text-3xl font-bold text-[#FAF9F6]">
                Featured Collection
              </h2>
            </div>
            <Link
              href="/catalogue"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#B4935A] hover:text-[#FAF9F6] transition-colors"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-7">
            {featuredBooks.map((book) => (
              <BookCard
                key={book.id}
                id={book.id}
                title={book.title}
                author={book.author}
                coverImage={book.coverImage}
                category={{ name: book.categoryName, slug: book.categorySlug }}
                totalCopies={book.totalCopies}
                availableCopies={book.availableCopies}
              />
            ))}
          </div>
        </div>
      </section>

      {/* How Borrowing Works */}
      <section className="border-t border-[#262626] bg-[#121212]">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B4935A] mb-2">
              Circulation Protocol
            </p>
            <h2 className="font-display text-3xl font-bold text-[#FAF9F6]">
              How Library Borrowing Works
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: "01", title: "Discover", desc: "Search our catalogue by title, author, ISBN, or discipline." },
              { step: "02", title: "Request", desc: "Submit a borrowing request directly from your student portal." },
              { step: "03", title: "Approve", desc: "A librarian verifies eligibility and reserves your physical copy." },
              { step: "04", title: "Collect & Track", desc: "Pick up your volume and track deadlines or renewals online." },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl border border-[#262626] bg-[#1A1A1A] p-6">
                <span className="font-mono text-xs text-[#B4935A]">{item.step}</span>
                <h3 className="font-display text-lg font-semibold text-[#FAF9F6] mt-3 mb-2">{item.title}</h3>
                <p className="text-sm text-[#A3A3A3] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#262626] bg-[#0D0D0D] text-[#A3A3A3]">
        <div className="mx-auto max-w-7xl px-6 py-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p className="font-display text-sm font-semibold text-[#FAF9F6]">
            Olabisi Onabanjo University Digital Library
          </p>
          <div className="flex items-center gap-6">
            <Link href="/catalogue" className="hover:text-[#FAF9F6]">Collection</Link>
            <Link href="/login" className="hover:text-[#FAF9F6]">Sign In</Link>
            <Link href="/register" className="hover:text-[#FAF9F6]">Register</Link>
          </div>
          <p>© {new Date().getFullYear()} OOU Library</p>
        </div>
      </footer>
    </div>
  );
}
