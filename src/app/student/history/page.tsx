import { redirect } from "next/navigation";
import { db, initDatabase } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { StudentLayout } from "@/components/StudentLayout";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function StudentHistoryPage() {
  initDatabase();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "STUDENT") redirect("/librarian");

  const transactions = db
    .prepare(
      `SELECT bt.*, b.title as bookTitle, b.author as bookAuthor, bc.accessionNumber
       FROM BorrowTransaction bt
       JOIN Book b ON bt.bookId = b.id
       JOIN BookCopy bc ON bt.copyId = bc.id
       WHERE bt.studentId = ?
       ORDER BY bt.issuedAt DESC`
    )
    .all(user.id) as {
      id: string;
      bookTitle: string;
      bookAuthor: string;
      accessionNumber: string;
      issuedAt: string;
      expectedReturnAt: string;
      returnedAt: string | null;
      status: string;
    }[];

  return (
    <StudentLayout
      title="Borrowing History"
      subtitle="A complete archive of all volumes you have borrowed from the university library."
      userName={(user.studentProfile?.fullName as string) || user.email}
    >
      <div className="overflow-x-auto rounded-2xl border border-[#EAE7E1] bg-[#FFFFFF]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#EAE7E1] bg-[#F0EDE7]/60 text-[11px] uppercase tracking-[0.14em] text-[#242323]">
            <tr>
              <th className="px-5 py-3.5">Book Title</th>
              <th className="px-5 py-3.5">Accession No.</th>
              <th className="px-5 py-3.5">Borrowing Date</th>
              <th className="px-5 py-3.5">Return Date</th>
              <th className="px-5 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE7E1]">
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-[#85817B]">
                  No borrowing history recorded yet.
                </td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-[#FAF9F6]">
                  <td className="px-5 py-4">
                    <p className="font-display font-semibold text-[#242323]">{tx.bookTitle}</p>
                    <p className="text-xs text-[#85817B]">{tx.bookAuthor}</p>
                  </td>
                  <td className="px-5 py-4 text-xs text-[#85817B]">{tx.accessionNumber}</td>
                  <td className="px-5 py-4 text-xs text-[#242323]">{formatDate(tx.issuedAt)}</td>
                  <td className="px-5 py-4 text-xs text-[#242323]">
                    {tx.returnedAt ? formatDate(tx.returnedAt) : `Due ${formatDate(tx.expectedReturnAt)}`}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                        tx.status === "RETURNED"
                          ? "bg-emerald-50 text-emerald-700"
                          : tx.status === "OVERDUE"
                          ? "bg-rose-50 text-rose-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </StudentLayout>
  );
}
