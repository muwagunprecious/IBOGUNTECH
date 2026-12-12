import { NextResponse } from "next/server";
import { db, initDatabase } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    initDatabase();
    const user = await requireAuth(["ADMIN", "LIBRARIAN", "STUDENT"]);
    const nowIso = new Date().toISOString();

    db.prepare("UPDATE BorrowTransaction SET status = 'OVERDUE' WHERE status = 'ISSUED' AND expectedReturnAt < ?").run(nowIso);

    const totalBooks = (db.prepare("SELECT COUNT(*) as c FROM Book WHERE isArchived = 0").get() as { c: number }).c;
    const totalCopies = (db.prepare("SELECT COUNT(*) as c FROM BookCopy").get() as { c: number }).c;
    const availableCopies = (db.prepare("SELECT COUNT(*) as c FROM BookCopy WHERE status = 'AVAILABLE'").get() as { c: number }).c;
    const issuedCopies = (db.prepare("SELECT COUNT(*) as c FROM BookCopy WHERE status = 'ISSUED'").get() as { c: number }).c;
    const pendingRequests = (db.prepare("SELECT COUNT(*) as c FROM BorrowRequest WHERE status = 'PENDING'").get() as { c: number }).c;
    const currentlyIssued = (db.prepare("SELECT COUNT(*) as c FROM BorrowTransaction WHERE status IN ('ISSUED', 'OVERDUE')").get() as { c: number }).c;
    const overdueBooks = (db.prepare("SELECT COUNT(*) as c FROM BorrowTransaction WHERE status = 'OVERDUE'").get() as { c: number }).c;
    const totalStudents = (db.prepare("SELECT COUNT(*) as c FROM User WHERE role = 'STUDENT'").get() as { c: number }).c;
    const returnedThisMonth = (db.prepare("SELECT COUNT(*) as c FROM BorrowTransaction WHERE status = 'RETURNED'").get() as { c: number }).c;

    const recentActivities = db
      .prepare("SELECT id, action, details, createdAt FROM ActivityLog ORDER BY createdAt DESC LIMIT 10")
      .all();

    const topBooks = (
      db.prepare("SELECT title, borrowCount FROM Book WHERE isArchived = 0 ORDER BY borrowCount DESC LIMIT 6").all() as {
        title: string;
        borrowCount: number;
      }[]
    ).map((b) => ({
      name: b.title.length > 20 ? b.title.slice(0, 20) + "…" : b.title,
      borrows: b.borrowCount,
    }));

    const popularCategories = db
      .prepare(
        `SELECT c.name, COUNT(b.id) as books, COALESCE(SUM(b.borrowCount), 0) as borrows
         FROM Category c
         LEFT JOIN Book b ON c.id = b.categoryId
         GROUP BY c.id
         ORDER BY borrows DESC
         LIMIT 6`
      )
      .all();

    return NextResponse.json({
      role: user.role,
      stats: {
        totalBooks,
        totalCopies,
        availableCopies,
        issuedCopies,
        pendingRequests,
        currentlyIssued,
        overdueBooks,
        totalStudents,
        returnedThisMonth,
      },
      recentActivities,
      charts: {
        topBooks,
        popularCategories,
      },
    });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to fetch dashboard data." }, { status: 500 });
  }
}
