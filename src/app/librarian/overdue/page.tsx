"use client";

import { useEffect, useState, useCallback } from "react";
import { LibrarianLayout } from "@/components/LibrarianLayout";
import { formatDate, getDaysRemaining } from "@/lib/utils";
import { RotateCcw, AlertTriangle } from "lucide-react";

interface OverdueTx {
  id: string;
  issuedAt: string;
  expectedReturnAt: string;
  book: { title: string };
  copy: { accessionNumber: string };
  student: {
    email: string;
    studentProfile: {
      fullName: string;
      matricNumber: string;
      department: string;
      phone: string | null;
    } | null;
  };
}

export default function LibrarianOverduePage() {
  const [items, setItems] = useState<OverdueTx[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/transactions?filter=overdue");
    const d = await res.json();
    setItems(d.transactions || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleReturn(id: string) {
    const res = await fetch(`/api/transactions/${id}/return`, { method: "POST" });
    if (res.ok) {
      setFeedback("Overdue book returned and inventory restored.");
      load();
    }
  }

  return (
    <LibrarianLayout
      title="Overdue Books"
      subtitle="Students with past-due volumes requiring follow-up and return."
    >
      <div className="space-y-6">
        {feedback && (
          <div className="border border-[#526C55]/40 bg-[#526C55]/10 px-4 py-3 text-sm text-[#526C55]">
            {feedback}
          </div>
        )}

        <div className="overflow-x-auto border border-[#E2D9C8] bg-[#F8F5EF]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2D9C8] bg-[#EFE9DE]/70 text-[11px] uppercase tracking-[0.14em] text-[#30221D]">
              <tr>
                <th className="px-5 py-3.5">Student & Contact</th>
                <th className="px-5 py-3.5">Book & Copy</th>
                <th className="px-5 py-3.5">Expected Return</th>
                <th className="px-5 py-3.5">Days Overdue</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2D9C8]">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-[#526C55]">
                    No overdue books at this time.
                  </td>
                </tr>
              ) : (
                items.map((tx) => {
                  const daysOver = Math.abs(getDaysRemaining(tx.expectedReturnAt));
                  return (
                    <tr key={tx.id} className="hover:bg-[#EFE9DE]/30">
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#292522]">
                          {tx.student.studentProfile?.fullName || tx.student.email}
                        </p>
                        <p className="text-xs text-[#82776B]">
                          {tx.student.studentProfile?.matricNumber} • {tx.student.studentProfile?.department}
                        </p>
                        <p className="text-xs text-[#82776B]">
                          {tx.student.email} {tx.student.studentProfile?.phone ? `• ${tx.student.studentProfile.phone}` : ""}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-serif font-medium text-[#292522]">{tx.book.title}</p>
                        <p className="text-xs text-[#82776B]">{tx.copy.accessionNumber}</p>
                      </td>
                      <td className="px-5 py-4 text-xs text-[#292522]">
                        {formatDate(tx.expectedReturnAt)}
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1 bg-[#A44740]/15 px-2.5 py-1 text-xs font-medium text-[#A44740]">
                          <AlertTriangle className="h-3 w-3" />
                          {daysOver} days
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => handleReturn(tx.id)}
                          className="inline-flex items-center gap-1.5 bg-[#54212B] px-3 py-1.5 text-xs text-[#F8F5EF] hover:bg-[#3D161E]"
                        >
                          <RotateCcw className="h-3 w-3 text-[#B4935A]" />
                          Record Return
                        </button>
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
