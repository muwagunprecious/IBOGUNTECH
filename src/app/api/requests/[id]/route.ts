import { NextResponse } from "next/server";
import { db, initDatabase, newId, withTransaction } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    initDatabase();
    const user = await requireAuth(["ADMIN", "LIBRARIAN", "STUDENT"]);
    const { id } = await context.params;
    const body = await req.json();
    const action = typeof body.action === "string" ? body.action.toUpperCase() : "";
    const rejectionReason = typeof body.rejectionReason === "string" ? body.rejectionReason.trim() : null;

    const br = db
      .prepare(
        `SELECT br.*, b.title as bookTitle
         FROM BorrowRequest br
         JOIN Book b ON br.bookId = b.id
         WHERE br.id = ?`
      )
      .get(id) as { id: string; studentId: string; bookId: string; status: string; bookTitle: string } | undefined;

    if (!br) {
      return NextResponse.json({ error: "Borrowing request not found." }, { status: 404 });
    }

    if (user.role === "STUDENT") {
      if (br.studentId !== user.id || action !== "CANCEL") {
        return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
      }
      if (br.status !== "PENDING") {
        return NextResponse.json({ error: "Only pending requests can be cancelled." }, { status: 400 });
      }
      db.prepare("UPDATE BorrowRequest SET status = 'CANCELLED' WHERE id = ?").run(id);
      return NextResponse.json({ success: true });
    }

    if (action === "APPROVE") {
      if (br.status !== "PENDING") {
        return NextResponse.json({ error: "Only pending requests can be approved." }, { status: 400 });
      }
      withTransaction(() => {
        db.prepare("UPDATE BorrowRequest SET status = 'APPROVED', reviewedAt = datetime('now'), reviewedById = ? WHERE id = ?").run(user.id, id);
        db.prepare(`INSERT INTO Notification (id, userId, title, message, type, link) VALUES (?, ?, ?, ?, 'SUCCESS', '/student/my-books')`).run(
          newId(),
          br.studentId,
          "Borrowing Request Approved",
          `Your request for "${br.bookTitle}" has been approved. Please visit the circulation desk to collect your copy.`
        );
      });
      return NextResponse.json({ success: true });
    }

    if (action === "REJECT") {
      if (!["PENDING", "APPROVED"].includes(br.status)) {
        return NextResponse.json({ error: "This request cannot be rejected." }, { status: 400 });
      }
      withTransaction(() => {
        db.prepare("UPDATE BorrowRequest SET status = 'REJECTED', rejectionReason = ?, reviewedAt = datetime('now'), reviewedById = ? WHERE id = ?").run(
          rejectionReason || "Request declined by librarian.",
          user.id,
          id
        );
        db.prepare(`INSERT INTO Notification (id, userId, title, message, type, link) VALUES (?, ?, ?, ?, 'DANGER', '/student/my-books')`).run(
          newId(),
          br.studentId,
          "Borrowing Request Declined",
          `Your request for "${br.bookTitle}" was declined.`
        );
      });
      return NextResponse.json({ success: true });
    }

    if (action === "ISSUE") {
      if (!["PENDING", "APPROVED"].includes(br.status)) {
        return NextResponse.json({ error: "Request must be pending or approved to issue." }, { status: 400 });
      }

      const settings = (db.prepare("SELECT borrowDurationDays FROM LibrarySettings WHERE id = 'default'").get() as { borrowDurationDays: number }) || { borrowDurationDays: 14 };

      const txId = withTransaction(() => {
        const copy = db
          .prepare("SELECT id, accessionNumber FROM BookCopy WHERE bookId = ? AND status = 'AVAILABLE' ORDER BY accessionNumber ASC LIMIT 1")
          .get(br.bookId) as { id: string; accessionNumber: string } | undefined;

        if (!copy) {
          throw new Error("NO_AVAILABLE_COPY");
        }

        db.prepare("UPDATE BookCopy SET status = 'ISSUED', updatedAt = datetime('now') WHERE id = ?").run(copy.id);

        const issuedAt = new Date();
        const expectedReturnAt = new Date(issuedAt.getTime() + settings.borrowDurationDays * 86400000);
        const newTxId = newId();

        db.prepare(
          `INSERT INTO BorrowTransaction (id, requestId, studentId, bookId, copyId, issuedById, issuedAt, expectedReturnAt, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'ISSUED')`
        ).run(newTxId, br.id, br.studentId, br.bookId, copy.id, user.id, issuedAt.toISOString(), expectedReturnAt.toISOString());

        db.prepare("UPDATE BorrowRequest SET status = 'FULFILLED', reviewedAt = COALESCE(reviewedAt, datetime('now')), reviewedById = COALESCE(reviewedById, ?) WHERE id = ?").run(
          user.id,
          id
        );
        db.prepare("UPDATE Book SET borrowCount = borrowCount + 1 WHERE id = ?").run(br.bookId);

        db.prepare(`INSERT INTO Notification (id, userId, title, message, type, link) VALUES (?, ?, ?, ?, 'SUCCESS', '/student/my-books')`).run(
          newId(),
          br.studentId,
          "Book Issued",
          `"${br.bookTitle}" (Copy ${copy.accessionNumber}) has been issued to you. Expected return date: ${expectedReturnAt.toLocaleDateString()}.`
        );

        db.prepare(`INSERT INTO ActivityLog (id, actorId, action, entityType, entityId, details) VALUES (?, ?, 'BOOK_ISSUED', 'BorrowTransaction', ?, ?)`).run(
          newId(),
          user.id,
          newTxId,
          `Issued "${br.bookTitle}" (${copy.accessionNumber})`
        );

        return newTxId;
      });

      return NextResponse.json({ transaction: { id: txId } });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN") {
        return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
      }
      if (error.message === "NO_AVAILABLE_COPY") {
        return NextResponse.json({ error: "No available physical copies left to issue." }, { status: 409 });
      }
    }
    return NextResponse.json({ error: "Failed to process borrowing request." }, { status: 500 });
  }
}
