import { NextResponse } from "next/server";
import { db, initDatabase } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    initDatabase();
    const user = await requireAuth(["ADMIN", "LIBRARIAN", "STUDENT"]);
    const rows = db
      .prepare("SELECT * FROM Notification WHERE userId = ? ORDER BY createdAt DESC LIMIT 40")
      .all(user.id) as { id: string; title: string; message: string; type: string; isRead: number; link: string | null; createdAt: string }[];

    const notifications = rows.map((r) => ({ ...r, isRead: Boolean(r.isRead) }));
    const unreadCount = notifications.filter((n) => !n.isRead).length;
    return NextResponse.json({ notifications, unreadCount });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to fetch notifications." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    initDatabase();
    const user = await requireAuth(["ADMIN", "LIBRARIAN", "STUDENT"]);
    const body = await req.json().catch(() => ({}));

    if (body.markAllRead) {
      db.prepare("UPDATE Notification SET isRead = 1 WHERE userId = ? AND isRead = 0").run(user.id);
    } else if (typeof body.id === "string") {
      db.prepare("UPDATE Notification SET isRead = 1 WHERE id = ? AND userId = ?").run(body.id, user.id);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to update notifications." }, { status: 500 });
  }
}
