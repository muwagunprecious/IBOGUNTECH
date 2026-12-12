import { NextResponse } from "next/server";
import { db, initDatabase, newId, withTransaction } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    initDatabase();
    const user = await requireAuth(["ADMIN", "LIBRARIAN"]);
    const { id } = await context.params;

    const existing = db
      .prepare(
        `SELECT bt.*, b.title as bookTitle, bc.accessionNumber
         FROM BorrowTransaction bt
         JOIN Book b ON bt.bookId = b.id
         JOIN BookCopy bc ON bt.copyId = bc.id
         WHERE bt.id = ?`
      )
      .get(id) as { id: string; studentId: string; copyId: string; status: string; bookTitle: string; accessionNumber: string } | undefined;

    if (!existing) {
      return NextResponse.json({ error: "Transaction not found." }, { status: 404 });
    }

    if (existing.status === "RETURNED") {
      return NextResponse.json({ error: "This book has already been returned." }, { status: 400 });
    }

    withTransaction(() => {
      db.prepare("UPDATE BorrowTransaction SET status = 'RETURNED', returnedAt = datetime('now'), returnedToId = ?, updatedAt = datetime('now') WHERE id = ?").run(
        user.id,
        id
      );
      db.prepare("UPDATE BookCopy SET status = 'AVAILABLE', updatedAt = datetime('now') WHERE id = ?").run(existing.copyId);
      db.prepare(`INSERT INTO Notification (id, userId, title, message, type, link) VALUES (?, ?, ?, ?, 'SUCCESS', '/student/history')`).run(
        newId(),
        existing.studentId,
        "Book Return Confirmed",
        `Thank you. Your return of "${existing.bookTitle}" (Copy ${existing.accessionNumber}) has been recorded.`
      );
      db.prepare(`INSERT INTO ActivityLog (id, actorId, action, entityType, entityId, details) VALUES (?, ?, 'BOOK_RETURNED', 'BorrowTransaction', ?, ?)`).run(
        newId(),
        user.id,
        id,
        `Returned "${existing.bookTitle}" (${existing.accessionNumber})`
      );
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to record book return." }, { status: 500 });
  }
}
