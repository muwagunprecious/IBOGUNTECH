"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, CheckCircle2 } from "lucide-react";

export function RequestBorrowButton({
  bookId,
  availableCopies,
  userRole,
}: {
  bookId: string;
  availableCopies: number;
  userRole?: string | null;
}) {
  const router = useRouter();
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  if (!userRole) {
    return (
      <Link
        href="/login"
        className="inline-flex items-center justify-center gap-2 bg-[#54212B] px-8 py-4 text-xs font-medium uppercase tracking-[0.16em] text-[#F8F5EF] hover:bg-[#3D161E] transition-colors"
      >
        Sign In as Student to Borrow
      </Link>
    );
  }

  if (userRole !== "STUDENT") {
    return (
      <div className="border border-[#E2D9C8] bg-[#EFE9DE] px-5 py-3 text-xs text-[#82776B]">
        Signed in as Staff ({userRole}). Switch to a student account to submit borrowing requests.
      </div>
    );
  }

  if (availableCopies < 1) {
    return (
      <button
        disabled
        className="inline-flex items-center justify-center gap-2 bg-[#D6CEC2] px-8 py-4 text-xs font-medium uppercase tracking-[0.16em] text-[#82776B] cursor-not-allowed"
      >
        Currently Unavailable
      </button>
    );
  }

  async function handleRequest() {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId, notes }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Failed to submit request." });
      } else {
        setMessage({
          type: "success",
          text: "Borrowing request submitted! A librarian will review it shortly.",
        });
        setNotes("");
        router.refresh();
      }
    } catch {
      setMessage({ type: "error", text: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      {message && (
        <div
          className={`flex items-start gap-2.5 border px-4 py-3 text-sm ${
            message.type === "success"
              ? "border-[#526C55]/40 bg-[#526C55]/10 text-[#526C55]"
              : "border-[#A44740]/40 bg-[#A44740]/10 text-[#A44740]"
          }`}
        >
          {message.type === "success" && <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      <div>
        <label className="block text-xs uppercase tracking-[0.14em] text-[#82776B] mb-1.5">
          Optional Note to Librarian
        </label>
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g., Needed for seminar presentation"
          className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-2.5 text-sm focus:border-[#54212B] focus:outline-none"
        />
      </div>

      <button
        onClick={handleRequest}
        disabled={loading}
        className="inline-flex items-center justify-center gap-2.5 bg-[#54212B] px-8 py-4 text-xs font-medium uppercase tracking-[0.16em] text-[#F8F5EF] hover:bg-[#3D161E] disabled:opacity-60 transition-colors"
      >
        <BookOpen className="h-4 w-4 text-[#B4935A]" />
        {loading ? "Submitting Request..." : "Request to Borrow"}
      </button>
    </div>
  );
}
