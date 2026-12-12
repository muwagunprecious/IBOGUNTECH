"use client";

import { useEffect, useState } from "react";
import { LibrarianLayout } from "@/components/LibrarianLayout";
import { exportToCSV, formatDate } from "@/lib/utils";
import { Download, Printer } from "lucide-react";

interface Transaction {
  id: string;
  issuedAt: string;
  expectedReturnAt: string;
  returnedAt: string | null;
  status: string;
  book: { title: string; isbn: string };
  copy: { accessionNumber: string };
  student: { email: string; studentProfile: { fullName: string; matricNumber: string } | null };
}

export default function LibrarianReportsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    fetch("/api/transactions?filter=all")
      .then((res) => res.json())
      .then((d) => setTransactions(d.transactions || []));
  }, []);

  function handleExportCSV() {
    exportToCSV(
      `oou-library-circulation-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Transaction ID", "Student Name", "Matric No", "Book Title", "Accession No", "Issued Date", "Due Date", "Returned Date", "Status"],
      transactions.map((t) => [
        t.id,
        t.student.studentProfile?.fullName || t.student.email,
        t.student.studentProfile?.matricNumber || "",
        t.book.title,
        t.copy.accessionNumber,
        formatDate(t.issuedAt),
        formatDate(t.expectedReturnAt),
        formatDate(t.returnedAt),
        t.status,
      ])
    );
  }

  return (
    <LibrarianLayout
      title="Reports & Analytics"
      subtitle="Export circulation ledgers to CSV or print official library reports."
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-3 no-print">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 bg-[#54212B] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F5EF] hover:bg-[#3D161E]"
          >
            <Download className="h-4 w-4 text-[#B4935A]" />
            Export Circulation CSV
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 border border-[#30221D] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#30221D] hover:bg-[#30221D] hover:text-[#F8F5EF]"
          >
            <Printer className="h-4 w-4" />
            Print Report
          </button>
        </div>

        <div className="overflow-x-auto border border-[#E2D9C8] bg-[#F8F5EF]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2D9C8] bg-[#EFE9DE]/70 text-[11px] uppercase tracking-[0.14em] text-[#30221D]">
              <tr>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Book Title</th>
                <th className="px-5 py-3.5">Copy</th>
                <th className="px-5 py-3.5">Issued</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2D9C8]">
              {transactions.map((t) => (
                <tr key={t.id}>
                  <td className="px-5 py-3.5">
                    {t.student.studentProfile?.fullName || t.student.email}
                  </td>
                  <td className="px-5 py-3.5 font-serif">{t.book.title}</td>
                  <td className="px-5 py-3.5 text-xs text-[#82776B]">{t.copy.accessionNumber}</td>
                  <td className="px-5 py-3.5 text-xs text-[#82776B]">{formatDate(t.issuedAt)}</td>
                  <td className="px-5 py-3.5 text-xs font-medium">{t.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </LibrarianLayout>
  );
}
