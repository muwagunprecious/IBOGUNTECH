import { NextResponse } from "next/server";
import { db, initDatabase, newId } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    initDatabase();
    const user = await requireAuth(["STUDENT"]);
    const body = await req.json();
    const transactionId = typeof body.transactionId === "string" ? body.transactionId.trim() : "";
    const requestedDays = Math.min(14, Math.max(1, Number(body.requestedDays) || 7));

    if (!transactionId) {
      return NextResponse.json({ error: "Transaction ID is required." }, { status: 400 });
    }

    const settings = (db.prepare("SELECT allowRenewals, maxRenewals FROM LibrarySettings WHERE id = 'default'").get() as {
      allowRenewals: number;
      maxRenewals: number;
    }) || { allowRenewals: 1, maxRenewals: 2 };

    if (!settings.allowRenewals) {
      return NextResponse.json({ error: "Book renewals are currently disabled." }, { status: 403 });
    }

    const txRecord = db
      .prepare("SELECT bt.*, b.title as bookTitle FROM BorrowTransaction bt JOIN Book b ON bt.bookId = b.id WHERE bt.id = ?")
      .get(transactionId) as { id: string; studentId: string; bookId: string; status: string; renewalCount: number; bookTitle: string } | undefined;

    if (!txRecord || txRecord.studentId !== user.id) {
      return NextResponse.json({ error: "Borrowing transaction not found." }, { status: 404 });
    }
    if (txRecord.status === "RETURNED") {
      return NextResponse.json({ error: "Cannot renew an already returned book." }, { status: 400 });
    }
    if (txRecord.renewalCount >= settings.maxRenewals) {
      return NextResponse.json({ error: `Maximum renewal limit (${settings.maxRenewals}) reached.` }, { status: 403 });
    }

    const rid = newId();
    db.prepare(`INSERT INTO RenewalRequest (id, transactionId, studentId, requestedDays, status) VALUES (?, ?, ?, ?, 'PENDING')`).run(
      rid,
      transactionId,
      user.id,
      requestedDays
    );

    return NextResponse.json({ renewal: { id: rid } }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to submit renewal request." }, { status: 500 });
  }
}
