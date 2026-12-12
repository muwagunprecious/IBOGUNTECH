import { NextResponse } from "next/server";
import { db, initDatabase } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    initDatabase();
    const user = await requireAuth(["ADMIN", "LIBRARIAN", "STUDENT"]);
    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("filter")?.trim() || "all";

    const nowIso = new Date().toISOString();
    db.prepare("UPDATE BorrowTransaction SET status = 'OVERDUE' WHERE status = 'ISSUED' AND expectedReturnAt < ?").run(nowIso);

    const conditions: string[] = [];
    const params: string[] = [];

    if (user.role === "STUDENT") {
      conditions.push("bt.studentId = ?");
      params.push(user.id);
    }

    if (filter === "active") {
      conditions.push("bt.status IN ('ISSUED', 'OVERDUE')");
    } else if (filter === "due_soon") {
      const threeDays = new Date(Date.now() + 3 * 86400000).toISOString();
      conditions.push("bt.status = 'ISSUED' AND bt.expectedReturnAt >= ? AND bt.expectedReturnAt <= ?");
      params.push(nowIso, threeDays);
    } else if (filter === "overdue") {
      conditions.push("bt.status = 'OVERDUE'");
    } else if (filter === "returned") {
      conditions.push("bt.status = 'RETURNED'");
    }

    const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const rows = db
      .prepare(
        `SELECT bt.*,
                b.title as bookTitle, b.author as bookAuthor, b.isbn as bookIsbn, b.coverImage,
                bc.accessionNumber,
                u.email as studentEmail,
                sp.fullName as studentName, sp.matricNumber, sp.department, sp.phone
         FROM BorrowTransaction bt
         JOIN Book b ON bt.bookId = b.id
         JOIN BookCopy bc ON bt.copyId = bc.id
         JOIN User u ON bt.studentId = u.id
         LEFT JOIN StudentProfile sp ON u.id = sp.userId
         ${whereSql}
         ORDER BY bt.issuedAt DESC`
      )
      .all(...params) as Record<string, unknown>[];

    const transactions = rows.map((r) => ({
      id: r.id,
      issuedAt: r.issuedAt,
      expectedReturnAt: r.expectedReturnAt,
      returnedAt: r.returnedAt,
      status: r.status,
      renewalCount: r.renewalCount,
      book: {
        id: r.bookId,
        title: r.bookTitle,
        author: r.bookAuthor,
        isbn: r.bookIsbn,
        coverImage: r.coverImage,
      },
      copy: { accessionNumber: r.accessionNumber },
      student: {
        id: r.studentId,
        email: r.studentEmail,
        studentProfile: r.studentName
          ? {
              fullName: r.studentName,
              matricNumber: r.matricNumber,
              department: r.department,
              phone: r.phone,
            }
          : null,
      },
    }));

    return NextResponse.json({ transactions });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to fetch transactions." }, { status: 500 });
  }
}
