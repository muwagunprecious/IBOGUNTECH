import { NextResponse } from "next/server";
import { db, initDatabase } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    initDatabase();
    await requireAuth(["ADMIN", "LIBRARIAN"]);
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";

    const whereSql = q
      ? "WHERE u.role = 'STUDENT' AND (u.email LIKE ? OR sp.fullName LIKE ? OR sp.matricNumber LIKE ? OR sp.department LIKE ?)"
      : "WHERE u.role = 'STUDENT'";
    const like = `%${q}%`;
    const params = q ? [like, like, like, like] : [];

    const rows = db
      .prepare(
        `SELECT u.id, u.email, u.status, u.createdAt,
                sp.fullName, sp.matricNumber, sp.department, sp.faculty, sp.level, sp.phone,
                (SELECT COUNT(*) FROM BorrowTransaction bt WHERE bt.studentId = u.id AND bt.status IN ('ISSUED', 'OVERDUE')) as activeBorrowed,
                (SELECT COUNT(*) FROM BorrowTransaction bt WHERE bt.studentId = u.id) as totalBorrowed,
                (SELECT COUNT(*) FROM BorrowTransaction bt WHERE bt.studentId = u.id AND (bt.status = 'OVERDUE' OR (bt.status = 'ISSUED' AND bt.expectedReturnAt < datetime('now')))) as overdueCount
         FROM User u
         LEFT JOIN StudentProfile sp ON u.id = sp.userId
         ${whereSql}
         ORDER BY u.createdAt DESC`
      )
      .all(...params) as Record<string, unknown>[];

    const students = rows.map((r) => ({
      id: r.id,
      email: r.email,
      status: r.status,
      createdAt: r.createdAt,
      activeBorrowed: r.activeBorrowed,
      totalBorrowed: r.totalBorrowed,
      overdueCount: r.overdueCount,
      profile: r.fullName
        ? {
            fullName: r.fullName,
            matricNumber: r.matricNumber,
            department: r.department,
            faculty: r.faculty,
            level: r.level,
            phone: r.phone,
          }
        : null,
    }));

    return NextResponse.json({ students });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to fetch students." }, { status: 500 });
  }
}
