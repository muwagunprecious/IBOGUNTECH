import { NextResponse } from "next/server";
import { db, initDatabase } from "@/lib/db";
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

    if (user.role === "STUDENT" && user.id !== id) {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    }

    if (user.role === "STUDENT") {
      db.prepare("UPDATE StudentProfile SET phone = COALESCE(?, phone), level = COALESCE(?, level), updatedAt = datetime('now') WHERE userId = ?").run(
        typeof body.phone === "string" ? body.phone.trim() : null,
        typeof body.level === "string" ? body.level.trim() : null,
        id
      );
      return NextResponse.json({ success: true });
    }

    if (typeof body.status === "string" && ["ACTIVE", "SUSPENDED"].includes(body.status)) {
      db.prepare("UPDATE User SET status = ?, updatedAt = datetime('now') WHERE id = ?").run(body.status, id);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to update student." }, { status: 500 });
  }
}
