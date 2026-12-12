import Link from "next/link";
import { notFound } from "next/navigation";
import { db, initDatabase } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { RequestBorrowButton } from "@/components/RequestBorrowButton";
import { BookCard } from "@/components/BookCard";
import { ArrowLeft, BookOpen } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function BookDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  initDatabase();
  const { id } = await params;
  const user = await getCurrentUser();

  const book = db
    .prepare(
      `SELECT b.*, c.name as categoryName, c.slug as categorySlug
       FROM Book b
       JOIN Category c ON b.categoryId = c.id
       WHERE b.id = ?`
    )
    .get(id) as Record<string, unknown> | undefined;

  if (!book) {
    notFound();
  }

  const copies = db
    .prepare("SELECT id, status FROM BookCopy WHERE bookId = ?")
    .all(id) as { id: string; status: string }[];

  const totalCopies = copies.length;
  const availableCopies = copies.filter((c) => c.status === "AVAILABLE").length;

  const similarRows = db
    .prepare(
      `SELECT b.id, b.title, b.author, b.coverImage,
              c.name as categoryName, c.slug as categorySlug,
              (SELECT COUNT(*) FROM BookCopy bc WHERE bc.bookId = b.id) as totalCopies,
              (SELECT COUNT(*) FROM BookCopy bc WHERE bc.bookId = b.id AND bc.status = 'AVAILABLE') as availableCopies
       FROM Book b
       JOIN Category c ON b.categoryId = c.id
       WHERE b.isArchived = 0 AND b.id != ? AND (b.categoryId = ? OR b.author = ?)
       LIMIT 4`
    )
    .all(id, book.categoryId as string, book.author as string) as {
      id: string;
      title: string;
      author: string;
      coverImage: string | null;
      categoryName: string;
      categorySlug: string;
      totalCopies: number;
      availableCopies: number;
    }[];

  const navUser = user
    ? {
        role: user.role,
        name:
          (user.studentProfile?.fullName as string) ||
          (user.librarianProfile?.fullName as string) ||
          user.email,
      }
    : null;

  return (
    <div className="min-h-screen bg-[#121212] text-[#FAF9F6]">
      <Navbar user={navUser} />

      <main className="mx-auto max-w-6xl px-6 py-12">
        <Link
          href="/catalogue"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#A3A3A3] hover:text-[#FAF9F6] mb-10"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Collection
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <div className="aspect-[2/3] w-full overflow-hidden rounded-2xl border border-[#262626] bg-[#1A1A1A] shadow-[0_24px_50px_-15px_rgba(0,0,0,0.6)]">
              {book.coverImage ? (
                <img
                  src={book.coverImage as string}
                  alt={book.title as string}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-[#1A1A1A] p-8 text-center text-[#FAF9F6]">
                  <BookOpen className="mb-4 h-12 w-12 text-[#B4935A]" strokeWidth={1.5} />
                  <span className="font-display text-xl font-semibold">{book.title as string}</span>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-8">
            <div className="border-b border-[#262626] pb-6">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <span className="rounded-full bg-[#1A1A1A] border border-[#262626] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#FAF9F6]">
                  {book.categoryName as string}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider border ${
                    availableCopies > 0
                      ? "border-emerald-800 bg-emerald-950/60 text-emerald-400"
                      : "border-rose-800 bg-rose-950/60 text-rose-400"
                  }`}
                >
                  {availableCopies > 0
                    ? `${availableCopies} of ${totalCopies} Copies Available`
                    : "Currently Unavailable"}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#FAF9F6] leading-tight">
                {book.title as string}
              </h1>
              <p className="mt-2 text-lg text-[#A3A3A3]">by {book.author as string}</p>
            </div>

            <div className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B4935A]">
                Overview
              </h2>
              <p className="text-base leading-relaxed text-[#FAF9F6]">{book.summary as string}</p>
              <p className="text-sm leading-relaxed text-[#A3A3A3]">{book.description as string}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 border-y border-[#262626] py-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#A3A3A3]">ISBN</p>
                <p className="mt-1 text-sm font-medium text-[#FAF9F6]">{book.isbn as string}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#A3A3A3]">Publisher</p>
                <p className="mt-1 text-sm font-medium text-[#FAF9F6]">{book.publisher as string}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#A3A3A3]">Year</p>
                <p className="mt-1 text-sm font-medium text-[#FAF9F6]">{book.publicationYear as number}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#A3A3A3]">Edition</p>
                <p className="mt-1 text-sm font-medium text-[#FAF9F6]">{book.edition as string}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#A3A3A3]">Language</p>
                <p className="mt-1 text-sm font-medium text-[#FAF9F6]">{book.language as string}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#A3A3A3]">Shelf Location</p>
                <p className="mt-1 text-sm font-medium text-[#FAF9F6]">{book.shelfLocation as string}</p>
              </div>
            </div>

            <div className="pt-2">
              <RequestBorrowButton
                bookId={book.id as string}
                availableCopies={availableCopies}
                userRole={user?.role}
              />
            </div>
          </div>
        </div>

        {similarRows.length > 0 && (
          <section className="mt-20 pt-12 border-t border-[#262626]">
            <h2 className="font-display text-2xl font-bold text-[#FAF9F6] mb-8">
              Similar Books & Related Titles
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-7">
              {similarRows.map((b) => (
                <BookCard
                  key={b.id}
                  id={b.id}
                  title={b.title}
                  author={b.author}
                  coverImage={b.coverImage}
                  category={{ name: b.categoryName, slug: b.categorySlug }}
                  totalCopies={b.totalCopies}
                  availableCopies={b.availableCopies}
                />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
