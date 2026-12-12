import { NextResponse } from "next/server";
import { db, initDatabase } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    initDatabase();
    const settings = db.prepare("SELECT * FROM LibrarySettings WHERE id = 'default'").get() as Record<string, unknown> | undefined;
    return NextResponse.json({
      settings: settings
        ? {
            ...settings,
            allowRenewals: Boolean(settings.allowRenewals),
            enableOverduePenalties: Boolean(settings.enableOverduePenalties),
            allowRequestsWithOverdue: Boolean(settings.allowRequestsWithOverdue),
          }
        : null,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch settings." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    initDatabase();
    await requireAuth(["ADMIN"]);
    const body = await req.json();

    db.prepare(
      `UPDATE LibrarySettings
       SET libraryName = COALESCE(?, libraryName),
           maxBooksPerStudent = COALESCE(?, maxBooksPerStudent),
           borrowDurationDays = COALESCE(?, borrowDurationDays),
           maxRenewals = COALESCE(?, maxRenewals),
           allowRenewals = COALESCE(?, allowRenewals),
           allowRequestsWithOverdue = COALESCE(?, allowRequestsWithOverdue),
           updatedAt = datetime('now')
       WHERE id = 'default'`
    ).run(
      typeof body.libraryName === "string" ? body.libraryName.trim() : null,
      body.maxBooksPerStudent !== undefined ? Number(body.maxBooksPerStudent) : null,
      body.borrowDurationDays !== undefined ? Number(body.borrowDurationDays) : null,
      body.maxRenewals !== undefined ? Number(body.maxRenewals) : null,
      typeof body.allowRenewals === "boolean" ? (body.allowRenewals ? 1 : 0) : null,
      typeof body.allowRequestsWithOverdue === "boolean" ? (body.allowRequestsWithOverdue ? 1 : 0) : null
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to update settings." }, { status: 500 });
  }
}
