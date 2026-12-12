"use client";

import { useEffect, useState } from "react";
import { LibrarianLayout } from "@/components/LibrarianLayout";
import { formatDate } from "@/lib/utils";

interface Transaction {
  id: string;
  issuedAt: string;
  returnedAt: string | null;
  book: { title: string };
  copy: { accessionNumber: string };
  student: {
    email: string;
    studentProfile: { fullName: string; matricNumber: string } | null;
  };
}

export default function LibrarianReturnedPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    fetch("/api/transactions?filter=returned")
      .then((res) => res.json())
      .then((d) => setTransactions(d.transactions || []));
  }, []);

  return (
    <LibrarianLayout
      title="Returned Books"
      subtitle="Permanent archive of completed circulation transactions."
    >
      <div className="overflow-x-auto border border-[#E2D9C8] bg-[#F8F5EF]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E2D9C8] bg-[#EFE9DE]/70 text-[11px] uppercase tracking-[0.14em] text-[#30221D]">
            <tr>
              <th className="px-5 py-3.5">Student</th>
              <th className="px-5 py-3.5">Book & Accession</th>
              <th className="px-5 py-3.5">Issued</th>
              <th className="px-5 py-3.5">Returned</th>
              <th className="px-5 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2D9C8]">
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-[#82776B]">
                  No returned books recorded yet.
                </td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-[#EFE9DE]/30">
                  <td className="px-5 py-4">
                    <p className="font-medium text-[#292522]">
                      {tx.student.studentProfile?.fullName || tx.student.email}
                    </p>
                    <p className="text-xs text-[#82776B]">
                      {tx.student.studentProfile?.matricNumber}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-serif font-medium text-[#292522]">{tx.book.title}</p>
                    <p className="text-xs text-[#82776B]">{tx.copy.accessionNumber}</p>
                  </td>
                  <td className="px-5 py-4 text-xs text-[#82776B]">{formatDate(tx.issuedAt)}</td>
                  <td className="px-5 py-4 text-xs text-[#292522]">{formatDate(tx.returnedAt)}</td>
                  <td className="px-5 py-4">
                    <span className="inline-block bg-[#526C55]/15 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.1em] text-[#526C55]">
                      RETURNED
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </LibrarianLayout>
  );
}
