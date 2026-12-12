import { NextResponse } from "next/server";
import { db, initDatabase, newId } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    initDatabase();
    const user = await requireAuth(["ADMIN", "LIBRARIAN", "STUDENT"]);
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status")?.trim();

    const conditions: string[] = [];
    const params: string[] = [];

    if (user.role === "STUDENT") {
      conditions.push("br.studentId = ?");
      params.push(user.id);
    }
    if (status && status !== "ALL") {
      conditions.push("br.status = ?");
      params.push(status);
    }

    const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const rows = db
      .prepare(
        `SELECT br.*,
                b.title as bookTitle, b.author as bookAuthor,
                u.email as studentEmail,
                sp.fullName as studentName, sp.matricNumber, sp.department
         FROM BorrowRequest br
         JOIN Book b ON br.bookId = b.id
         JOIN User u ON br.studentId = u.id
         LEFT JOIN StudentProfile sp ON u.id = sp.userId
         ${whereSql}
         ORDER BY br.requestedAt DESC`
      )
      .all(...params) as Record<string, unknown>[];

    const requests = rows.map((r) => {
      const copies = db.prepare("SELECT status FROM BookCopy WHERE bookId = ?").all(r.bookId as string) as { status: string }[];
      return {
        id: r.id,
        status: r.status,
        notes: r.notes,
        rejectionReason: r.rejectionReason,
        requestedAt: r.requestedAt,
        book: { id: r.bookId, title: r.bookTitle, author: r.bookAuthor, copies },
        student: {
          id: r.studentId,
          email: r.studentEmail,
          studentProfile: r.studentName
            ? { fullName: r.studentName, matricNumber: r.matricNumber, department: r.department }
            : null,
        },
      };
    });

    return NextResponse.json({ requests });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to fetch borrowing requests." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    initDatabase();
    const user = await requireAuth(["STUDENT"]);
    const body = await req.json();
    const bookId = typeof body.bookId === "string" ? body.bookId.trim() : "";
    const notes = typeof body.notes === "string" ? body.notes.trim() : null;

    if (!bookId) {
      return NextResponse.json({ error: "Book ID is required." }, { status: 400 });
    }

    const settings = (db.prepare("SELECT * FROM LibrarySettings WHERE id = 'default'").get() as {
      maxBooksPerStudent: number;
      allowRequestsWithOverdue: number;
    }) || { maxBooksPerStudent: 4, allowRequestsWithOverdue: 0 };

    const book = db.prepare("SELECT * FROM Book WHERE id = ? AND isArchived = 0").get(bookId) as { id: string; title: string } | undefined;
    if (!book) {
      return NextResponse.json({ error: "Book not found or archived." }, { status: 404 });
    }

    const availableCopies = (
      db.prepare("SELECT COUNT(*) as c FROM BookCopy WHERE bookId = ? AND status = 'AVAILABLE'").get(bookId) as { c: number }
    ).c;

    if (availableCopies < 1) {
      return NextResponse.json({ error: "No copies of this book are currently available." }, { status: 409 });
    }

    const overdueCount = (
      db
        .prepare(
          "SELECT COUNT(*) as c FROM BorrowTransaction WHERE studentId = ? AND (status = 'OVERDUE' OR (status = 'ISSUED' AND expectedReturnAt < datetime('now')))"
        )
        .get(user.id) as { c: number }
    ).c;

    if (overdueCount > 0 && !settings.allowRequestsWithOverdue) {
      return NextResponse.json(
        { error: "You have unresolved overdue books. Please return them before making new requests." },
        { status: 403 }
      );
    }

    const activeBorrowed = (
      db.prepare("SELECT COUNT(*) as c FROM BorrowTransaction WHERE studentId = ? AND status IN ('ISSUED', 'OVERDUE')").get(user.id) as { c: number }
    ).c;
    const activeRequests = (
      db.prepare("SELECT COUNT(*) as c FROM BorrowRequest WHERE studentId = ? AND status IN ('PENDING', 'APPROVED')").get(user.id) as { c: number }
    ).c;

    if (activeBorrowed + activeRequests >= settings.maxBooksPerStudent) {
      return NextResponse.json(
        { error: `You have reached the maximum limit of ${settings.maxBooksPerStudent} active/requested books.` },
        { status: 403 }
      );
    }

    if (db.prepare("SELECT id FROM BorrowRequest WHERE studentId = ? AND bookId = ? AND status IN ('PENDING', 'APPROVED')").get(user.id, bookId)) {
      return NextResponse.json({ error: "You already have an active request for this book." }, { status: 409 });
    }

    if (db.prepare("SELECT id FROM BorrowTransaction WHERE studentId = ? AND bookId = ? AND status IN ('ISSUED', 'OVERDUE')").get(user.id, bookId)) {
      return NextResponse.json({ error: "You currently have a copy of this book borrowed." }, { status: 409 });
    }

    const reqId = newId();
    db.prepare(`INSERT INTO BorrowRequest (id, studentId, bookId, status, notes) VALUES (?, ?, ?, 'PENDING', ?)`).run(
      reqId,
      user.id,
      bookId,
      notes
    );

    db.prepare(`INSERT INTO Notification (id, userId, title, message, type, link) VALUES (?, ?, ?, ?, 'INFO', '/student/my-books')`).run(
      newId(),
      user.id,
      "Borrowing Request Submitted",
      `Your request for "${book.title}" has been submitted and is awaiting librarian review.`
    );

    const staff = db.prepare("SELECT id FROM User WHERE role IN ('LIBRARIAN', 'ADMIN') AND status = 'ACTIVE'").all() as { id: string }[];
    const notifStmt = db.prepare(`INSERT INTO Notification (id, userId, title, message, type, link) VALUES (?, ?, ?, ?, 'INFO', '/librarian/requests')`);
    for (const s of staff) {
      notifStmt.run(
        newId(),
        s.id,
        "New Borrowing Request",
        `${(user.studentProfile?.fullName as string) || user.email} requested "${book.title}".`
      );
    }

    db.prepare(`INSERT INTO ActivityLog (id, actorId, action, entityType, entityId, details) VALUES (?, ?, 'BORROW_REQUEST_CREATED', 'BorrowRequest', ?, ?)`).run(
      newId(),
      user.id,
      reqId,
      `${(user.studentProfile?.fullName as string) || user.email} requested "${book.title}"`
    );

    return NextResponse.json({ request: { id: reqId } }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to submit borrowing request." }, { status: 500 });
  }
}
