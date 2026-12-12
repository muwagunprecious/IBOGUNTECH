"use client";

import { useEffect, useState, useCallback } from "react";
import { LibrarianLayout } from "@/components/LibrarianLayout";
import { formatDate, getDaysRemaining } from "@/lib/utils";
import { RotateCcw } from "lucide-react";

interface Transaction {
  id: string;
  issuedAt: string;
  expectedReturnAt: string;
  status: string;
  book: { title: string };
  copy: { accessionNumber: string };
  student: {
    email: string;
    studentProfile: { fullName: string; matricNumber: string } | null;
  };
  issuedBy: { librarianProfile: { fullName: string } | null };
}

export default function LibrarianIssuedPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filter, setFilter] = useState("active");
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/transactions?filter=${filter}`);
    const data = await res.json();
    setTransactions(data.transactions || []);
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleReturn(id: string) {
    setFeedback(null);
    const res = await fetch(`/api/transactions/${id}/return`, { method: "POST" });
    if (res.ok) {
      setFeedback("Book return recorded and copy inventory updated to Available.");
      load();
    }
  }

  return (
    <LibrarianLayout
      title="Issued Books"
      subtitle="Monitor active circulation, due dates, and record book returns."
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {[
            { label: "Active", val: "active" },
            { label: "Due Soon (3d)", val: "due_soon" },
            { label: "Overdue", val: "overdue" },
            { label: "Returned", val: "returned" },
          ].map((f) => (
            <button
              key={f.val}
              onClick={() => setFilter(f.val)}
              className={`px-4 py-2 text-xs uppercase tracking-[0.14em] border transition-colors ${
                filter === f.val
                  ? "bg-[#54212B] text-[#F8F5EF] border-[#54212B]"
                  : "bg-[#F8F5EF] text-[#30221D] border-[#D6CEC2] hover:border-[#B4935A]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {feedback && (
          <div className="border border-[#526C55]/40 bg-[#526C55]/10 px-4 py-3 text-sm text-[#526C55]">
            {feedback}
          </div>
        )}

        <div className="overflow-x-auto border border-[#E2D9C8] bg-[#F8F5EF]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2D9C8] bg-[#EFE9DE]/70 text-[11px] uppercase tracking-[0.14em] text-[#30221D]">
              <tr>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Book & Accession</th>
                <th className="px-5 py-3.5">Issued</th>
                <th className="px-5 py-3.5">Expected Return</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2D9C8]">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[#82776B]">
                    No transactions match this filter.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => {
                  const days = getDaysRemaining(tx.expectedReturnAt);
                  return (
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
                      <td className="px-5 py-4 text-xs text-[#292522]">
                        {formatDate(tx.expectedReturnAt)}
                        {tx.status !== "RETURNED" && (
                          <span className="block text-[11px] text-[#82776B]">
                            {days < 0 ? `${Math.abs(days)}d overdue` : `${days}d remaining`}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-block px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.1em] ${
                            tx.status === "RETURNED"
                              ? "bg-[#526C55]/15 text-[#526C55]"
                              : tx.status === "OVERDUE"
                              ? "bg-[#A44740]/15 text-[#A44740]"
                              : "bg-[#B47C39]/15 text-[#B47C39]"
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        {tx.status !== "RETURNED" && (
                          <button
                            onClick={() => handleReturn(tx.id)}
                            className="inline-flex items-center gap-1.5 bg-[#54212B] px-3 py-1.5 text-xs text-[#F8F5EF] hover:bg-[#3D161E]"
                          >
                            <RotateCcw className="h-3 w-3 text-[#B4935A]" />
                            Record Return
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </LibrarianLayout>
  );
}
