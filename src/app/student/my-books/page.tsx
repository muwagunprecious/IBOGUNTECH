"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { StudentLayout } from "@/components/StudentLayout";
import { formatDate, getDaysRemaining } from "@/lib/utils";
import { BookOpen, RefreshCw, XCircle, Clock, AlertTriangle } from "lucide-react";

interface Transaction {
  id: string;
  issuedAt: string;
  expectedReturnAt: string;
  status: string;
  renewalCount: number;
  book: { id: string; title: string; author: string; coverImage: string | null };
  copy: { accessionNumber: string };
}

interface BorrowRequest {
  id: string;
  status: string;
  requestedAt: string;
  notes: string | null;
  rejectionReason: string | null;
  book: { id: string; title: string; author: string };
}

export default function StudentMyBooksPage() {
  const [userName, setUserName] = useState("Student");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [requests, setRequests] = useState<BorrowRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [meRes, txRes, reqRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/transactions?filter=active"),
        fetch("/api/requests"),
      ]);
      const meData = await meRes.json();
      if (meData.user?.studentProfile?.fullName) {
        setUserName(meData.user.studentProfile.fullName);
      }
      const txData = await txRes.json();
      const reqData = await reqRes.json();
      setTransactions(txData.transactions || []);
      setRequests(reqData.requests || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleRenew(transactionId: string) {
    setFeedback(null);
    const res = await fetch("/api/renewals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transactionId, requestedDays: 7 }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Could not submit renewal request.");
    } else {
      setFeedback("Renewal request submitted for librarian approval.");
      loadData();
    }
  }

  async function handleCancelRequest(requestId: string) {
    setFeedback(null);
    const res = await fetch(`/api/requests/${requestId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CANCEL" }),
    });
    if (res.ok) {
      setFeedback("Borrowing request cancelled.");
      loadData();
    }
  }

  return (
    <StudentLayout
      title="My Books"
      subtitle="Track your currently borrowed volumes, pending requests, and return deadlines."
      userName={userName}
    >
      <div className="space-y-10">
        {feedback && (
          <div className="border border-[#B4935A] bg-[#EFE9DE] px-5 py-3 text-sm text-[#292522]">
            {feedback}
          </div>
        )}

        {/* Currently Borrowed */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-medium text-[#292522]">
            Currently Borrowed ({transactions.length})
          </h2>

          {loading ? (
            <div className="h-32 bg-[#EFE9DE]/40 animate-pulse border border-[#E2D9C8]" />
          ) : transactions.length === 0 ? (
            <div className="border border-[#E2D9C8] bg-[#EFE9DE]/30 p-8 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-[#B4935A] mb-2" strokeWidth={1.25} />
              <p className="text-sm text-[#82776B]">No books currently checked out.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {transactions.map((tx) => {
                const daysLeft = getDaysRemaining(tx.expectedReturnAt);
                const isLate = daysLeft < 0;
                return (
                  <div
                    key={tx.id}
                    className="border border-[#E2D9C8] bg-[#EFE9DE]/50 p-6 flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link
                          href={`/books/${tx.book.id}`}
                          className="font-serif text-xl font-medium text-[#292522] hover:text-[#54212B]"
                        >
                          {tx.book.title}
                        </Link>
                        <p className="text-sm text-[#82776B] mt-1">{tx.book.author}</p>
                        <p className="text-xs text-[#82776B] mt-2">
                          Copy: {tx.copy.accessionNumber} • Borrowed: {formatDate(tx.issuedAt)}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium shrink-0 ${
                          isLate
                            ? "bg-[#A44740]/15 text-[#A44740]"
                            : daysLeft <= 3
                            ? "bg-[#B47C39]/15 text-[#B47C39]"
                            : "bg-[#526C55]/15 text-[#526C55]"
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
                            {daysLeft}d remaining
                          </>
                        )}
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#E2D9C8] pt-4">
                      <span className="text-xs text-[#82776B]">
                        Due: <strong className="text-[#292522]">{formatDate(tx.expectedReturnAt)}</strong>
                      </span>
                      <button
                        onClick={() => handleRenew(tx.id)}
                        className="inline-flex items-center gap-1.5 border border-[#30221D] px-3.5 py-1.5 text-xs uppercase tracking-[0.12em] text-[#30221D] hover:bg-[#30221D] hover:text-[#F8F5EF] transition-colors"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Request Renewal
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Borrowing Requests */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-medium text-[#292522]">
            Borrowing Requests
          </h2>

          {requests.length === 0 ? (
            <div className="border border-[#E2D9C8] bg-[#EFE9DE]/30 p-8 text-center text-sm text-[#82776B]">
              You have not submitted any borrowing requests yet.
            </div>
          ) : (
            <div className="overflow-x-auto border border-[#E2D9C8] bg-[#F8F5EF]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E2D9C8] bg-[#EFE9DE]/70 text-[11px] uppercase tracking-[0.14em] text-[#30221D]">
                  <tr>
                    <th className="px-5 py-3.5">Book Title</th>
                    <th className="px-5 py-3.5">Requested</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2D9C8]">
                  {requests.map((req) => (
                    <tr key={req.id} className="hover:bg-[#EFE9DE]/30">
                      <td className="px-5 py-4">
                        <p className="font-serif font-medium text-[#292522]">{req.book.title}</p>
                        <p className="text-xs text-[#82776B]">{req.book.author}</p>
                      </td>
                      <td className="px-5 py-4 text-xs text-[#82776B]">
                        {formatDate(req.requestedAt)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-block px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.1em] ${
                            req.status === "APPROVED"
                              ? "bg-[#526C55]/15 text-[#526C55]"
                              : req.status === "PENDING"
                              ? "bg-[#B47C39]/15 text-[#B47C39]"
                              : req.status === "REJECTED"
                              ? "bg-[#A44740]/15 text-[#A44740]"
                              : "bg-[#E2D9C8] text-[#82776B]"
                          }`}
                        >
                          {req.status === "APPROVED" ? "Ready for Collection" : req.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        {req.status === "PENDING" && (
                          <button
                            onClick={() => handleCancelRequest(req.id)}
                            className="inline-flex items-center gap-1 text-xs text-[#A44740] hover:underline"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </StudentLayout>
  );
}
