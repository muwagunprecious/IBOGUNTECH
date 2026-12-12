import Link from "next/link";
import { BOOKS } from "@/lib/mockData";
import { StudentLayout } from "@/components/StudentLayout";
import { BookCard } from "@/components/BookCard";
import { ArrowRight } from "lucide-react";

export default function StudentDashboardPage() {
  const recommendedBooks = BOOKS.slice(0, 4);

  return (
    <StudentLayout
      title="Welcome back, Scholar"
      subtitle="Olabisi Onabanjo University • Student Portal"
      userName="Student"
    >
      <div className="space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-[#EAE7E1] bg-[#FFFFFF] p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#85817B]">
              Currently Borrowed
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-[#242323]">0</p>
          </div>
          <div className="rounded-2xl border border-[#EAE7E1] bg-[#FFFFFF] p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#85817B]">
              Awaiting Approval
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-[#B4935A]">0</p>
          </div>
          <div className="rounded-2xl border border-[#EAE7E1] bg-[#FFFFFF] p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#85817B]">
              Overdue Books
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-emerald-700">0</p>
          </div>
        </div>

        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-[#242323]">
              Recommended for You
            </h2>
            <Link
              href="/student/catalogue"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#54212B]"
            >
              Browse All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-7">
            {recommendedBooks.map((book) => (
              <BookCard
                key={book.id}
                id={book.id}
                title={book.title}
                author={book.author}
                coverImage={book.coverImage}
                category={{ name: book.categoryName, slug: book.categorySlug }}
                totalCopies={book.totalCopies}
                availableCopies={book.availableCopies}
                href={`/books/${book.id}`}
              />
            ))}
          </div>
        </section>
      </div>
    </StudentLayout>
  );
}
