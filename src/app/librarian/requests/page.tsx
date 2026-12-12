"use client";

import { useEffect, useState, useCallback } from "react";
import { LibrarianLayout } from "@/components/LibrarianLayout";
import { formatDate } from "@/lib/utils";
import { Check, X, BookCheck } from "lucide-react";

interface RequestItem {
  id: string;
  status: string;
  requestedAt: string;
  notes: string | null;
  book: { id: string; title: string; author: string; copies: { status: string }[] };
  student: {
    id: string;
    email: string;
    studentProfile: { fullName: string; matricNumber: string; department: string } | null;
  };
}

export default function LibrarianRequestsPage() {
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [filter, setFilter] = useState("PENDING");
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/requests?status=${filter}`);
    const data = await res.json();
    setRequests(data.requests || []);
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleAction(id: string, action: "APPROVE" | "REJECT" | "ISSUE") {
    setFeedback(null);
    const res = await fetch(`/api/requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Action failed.");
    } else {
      setFeedback(
        action === "ISSUE"
          ? "Book issued and circulation transaction created."
          : `Request ${action.toLowerCase()}d.`
      );
      load();
    }
  }

  return (
    <LibrarianLayout
      title="Borrowing Requests"
      subtitle="Review student borrowing eligibility, approve requests, and issue physical copies."
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {["PENDING", "APPROVED", "FULFILLED", "REJECTED", "ALL"].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-2 text-xs uppercase tracking-[0.14em] border transition-colors ${
                filter === s
                  ? "bg-[#54212B] text-[#F8F5EF] border-[#54212B]"
                  : "bg-[#F8F5EF] text-[#30221D] border-[#D6CEC2] hover:border-[#B4935A]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {feedback && (
          <div className="border border-[#B4935A] bg-[#EFE9DE] px-4 py-3 text-sm text-[#292522]">
            {feedback}
          </div>
        )}

        <div className="overflow-x-auto border border-[#E2D9C8] bg-[#F8F5EF]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2D9C8] bg-[#EFE9DE]/70 text-[11px] uppercase tracking-[0.14em] text-[#30221D]">
              <tr>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Requested Book</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2D9C8]">
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-[#82776B]">
                    No borrowing requests in this queue.
                  </td>
                </tr>
              ) : (
                requests.map((r) => {
                  const avail = r.book.copies.filter((c) => c.status === "AVAILABLE").length;
                  return (
                    <tr key={r.id} className="hover:bg-[#EFE9DE]/30">
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#292522]">
                          {r.student.studentProfile?.fullName || r.student.email}
                        </p>
                        <p className="text-xs text-[#82776B]">
                          {r.student.studentProfile?.matricNumber} • {r.student.studentProfile?.department}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-serif font-medium text-[#292522]">{r.book.title}</p>
                        <p className="text-xs text-[#82776B]">
                          {avail} copies available {r.notes ? `• Note: "${r.notes}"` : ""}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-xs text-[#82776B]">{formatDate(r.requestedAt)}</td>
                      <td className="px-5 py-4">
                        <span className="inline-block bg-[#EFE9DE] px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.1em]">
                          {r.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right space-x-2">
                        {r.status === "PENDING" && (
                          <>
                            <button
                              onClick={() => handleAction(r.id, "APPROVE")}
                              className="inline-flex items-center gap-1 border border-[#526C55] px-2.5 py-1 text-xs text-[#526C55] hover:bg-[#526C55] hover:text-white"
                            >
                              <Check className="h-3 w-3" /> Approve
                            </button>
                            <button
                              onClick={() => handleAction(r.id, "ISSUE")}
                              className="inline-flex items-center gap-1 bg-[#54212B] px-2.5 py-1 text-xs text-[#F8F5EF] hover:bg-[#3D161E]"
                            >
                              <BookCheck className="h-3 w-3 text-[#B4935A]" /> Issue Now
                            </button>
                            <button
                              onClick={() => handleAction(r.id, "REJECT")}
                              className="inline-flex items-center gap-1 border border-[#A44740] px-2.5 py-1 text-xs text-[#A44740] hover:bg-[#A44740] hover:text-white"
                            >
                              <X className="h-3 w-3" /> Reject
                            </button>
                          </>
                        )}
                        {r.status === "APPROVED" && (
                          <button
                            onClick={() => handleAction(r.id, "ISSUE")}
                            className="inline-flex items-center gap-1 bg-[#54212B] px-3 py-1.5 text-xs text-[#F8F5EF] hover:bg-[#3D161E]"
                          >
                            <BookCheck className="h-3.5 w-3.5 text-[#B4935A]" /> Record Issuance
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
