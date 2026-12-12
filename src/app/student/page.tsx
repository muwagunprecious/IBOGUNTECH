import Link from "next/link";
import { redirect } from "next/navigation";
import { db, initDatabase } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { StudentLayout } from "@/components/StudentLayout";
import { BookCard } from "@/components/BookCard";
import { formatDate, getDaysRemaining } from "@/lib/utils";
import { ArrowRight, AlertTriangle, Clock, BookOpen } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StudentDashboardPage() {
  initDatabase();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "STUDENT") redirect("/librarian");

  const fullName = (user.studentProfile?.fullName as string) || "Scholar";
  const firstName = fullName.split(" ")[0];

  const activeBorrowed = db
    .prepare(
      `SELECT bt.*, b.title as bookTitle, bc.accessionNumber
       FROM BorrowTransaction bt
       JOIN Book b ON bt.bookId = b.id
       JOIN BookCopy bc ON bt.copyId = bc.id
       WHERE bt.studentId = ? AND bt.status IN ('ISSUED', 'OVERDUE')
       ORDER BY bt.expectedReturnAt ASC`
    )
    .all(user.id) as {
      id: string;
      bookTitle: string;
      accessionNumber: string;
      expectedReturnAt: string;
      status: string;
    }[];

  const pendingCount = (
    db
      .prepare(
        `SELECT COUNT(*) as c FROM BorrowRequest WHERE studentId = ? AND status IN ('PENDING', 'APPROVED')`
      )
      .get(user.id) as { c: number }
  ).c;

  const recommendedBooks = db
    .prepare(
      `SELECT b.id, b.title, b.author, b.coverImage,
              c.name as categoryName, c.slug as categorySlug,
              (SELECT COUNT(*) FROM BookCopy bc WHERE bc.bookId = b.id) as totalCopies,
              (SELECT COUNT(*) FROM BookCopy bc WHERE bc.bookId = b.id AND bc.status = 'AVAILABLE') as availableCopies
       FROM Book b
       JOIN Category c ON b.categoryId = c.id
       WHERE b.isArchived = 0
       ORDER BY b.borrowCount DESC
       LIMIT 4`
    )
    .all() as {
      id: string;
      title: string;
      author: string;
      coverImage: string | null;
      categoryName: string;
      categorySlug: string;
      totalCopies: number;
      availableCopies: number;
    }[];

  const overdueBooks = activeBorrowed.filter(
    (t) => t.status === "OVERDUE" || new Date(t.expectedReturnAt) < new Date()
  );

  return (
    <StudentLayout
      title={`Welcome back, ${firstName}`}
      subtitle={`${(user.studentProfile?.matricNumber as string) || ""} • ${(user.studentProfile?.department as string) || ""}`}
      userName={fullName}
    >
      <div className="space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-[#EAE7E1] bg-[#FFFFFF] p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#85817B]">
              Currently Borrowed
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-[#242323]">
              {activeBorrowed.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#EAE7E1] bg-[#FFFFFF] p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#85817B]">
              Awaiting Approval / Collection
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-[#B4935A]">
              {pendingCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[#EAE7E1] bg-[#FFFFFF] p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#85817B]">
              Overdue Books
            </p>
            <p
              className={`mt-2 font-display text-3xl font-bold ${
                overdueBooks.length > 0 ? "text-rose-700" : "text-emerald-700"
              }`}
            >
              {overdueBooks.length}
            </p>
          </div>
        </div>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-[#242323]">
              Upcoming Return Deadlines
            </h2>
            <Link
              href="/student/my-books"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#54212B]"
            >
              Manage My Books <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {activeBorrowed.length === 0 ? (
            <div className="rounded-2xl border border-[#EAE7E1] bg-[#FFFFFF] p-8 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-[#B4935A] mb-3" strokeWidth={1.5} />
              <p className="text-sm text-[#85817B]">You have no books currently checked out.</p>
              <Link
                href="/student/catalogue"
                className="mt-4 inline-block rounded-full bg-[#54212B] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6]"
              >
                Explore Catalogue
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeBorrowed.map((tx) => {
                const daysLeft = getDaysRemaining(tx.expectedReturnAt);
                const isLate = daysLeft < 0;
                const isDueSoon = daysLeft >= 0 && daysLeft <= 3;

                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between rounded-2xl border border-[#EAE7E1] bg-[#FFFFFF] p-5"
                  >
                    <div className="space-y-1 pr-4">
                      <p className="font-display text-lg font-semibold text-[#242323]">
                        {tx.bookTitle}
                      </p>
                      <p className="text-xs text-[#85817B]">
                        Copy {tx.accessionNumber} • Due {formatDate(tx.expectedReturnAt)}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium shrink-0 ${
                        isLate
                          ? "bg-rose-50 text-rose-700"
                          : isDueSoon
                          ? "bg-amber-50 text-amber-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {isLate ? (
                        <>
                          <AlertTriangle className="h-3.5 w-3.5" />
                          {Math.abs(daysLeft)}d overdue
                        </>
                      ) : (
                        <>
                          <Clock className="h-3.5 w-3.5" />
                          {daysLeft}d left
                        </>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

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
