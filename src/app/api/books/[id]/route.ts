import { NextResponse } from "next/server";
import { db, initDatabase, newId, withTransaction } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    initDatabase();
    const user = await requireAuth(["ADMIN", "LIBRARIAN"]);
    const { id } = await context.params;
    const body = await req.json();

    const existing = db.prepare("SELECT * FROM Book WHERE id = ?").get(id) as Record<string, unknown> | undefined;
    if (!existing) {
      return NextResponse.json({ error: "Book not found." }, { status: 404 });
    }

    if (body.addCopies && Number(body.addCopies) > 0) {
      const count = Math.min(50, Number(body.addCopies));
      const baseCount = (db.prepare("SELECT COUNT(*) as c FROM BookCopy WHERE bookId = ?").get(id) as { c: number }).c;
      const prefix = `OOU-${String(existing.isbn).replace(/[^A-Za-z0-9]/g, "").slice(-4)}`;

      withTransaction(() => {
        const stmt = db.prepare(`INSERT INTO BookCopy (id, bookId, accessionNumber, status) VALUES (?, ?, ?, 'AVAILABLE')`);
        for (let i = 1; i <= count; i++) {
          stmt.run(newId(), id, `${prefix}-${String(baseCount + i).padStart(2, "0")}-${Date.now().toString().slice(-3)}`);
        }
        db.prepare(`INSERT INTO ActivityLog (id, actorId, action, entityType, entityId, details) VALUES (?, ?, 'COPIES_ADDED', 'Book', ?, ?)`).run(
          newId(),
          user.id,
          id,
          `Added ${count} new copies to "${existing.title}"`
        );
      });

      return NextResponse.json({ success: true });
    }

    if (typeof body.isArchived === "boolean") {
      db.prepare("UPDATE Book SET isArchived = ?, updatedAt = datetime('now') WHERE id = ?").run(body.isArchived ? 1 : 0, id);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to update book." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    initDatabase();
    const user = await requireAuth(["ADMIN", "LIBRARIAN"]);
    const { id } = await context.params;

    const active = (
      db.prepare("SELECT COUNT(*) as c FROM BorrowTransaction WHERE bookId = ? AND status IN ('ISSUED', 'OVERDUE')").get(id) as { c: number }
    ).c;

    if (active > 0) {
      return NextResponse.json(
        { error: "Cannot delete a book with active issued or overdue transactions. Archive it instead." },
        { status: 409 }
      );
    }

    const book = db.prepare("SELECT title FROM Book WHERE id = ?").get(id) as { title: string } | undefined;
    db.prepare("DELETE FROM Book WHERE id = ?").run(id);

    if (book) {
      db.prepare(`INSERT INTO ActivityLog (id, actorId, action, entityType, entityId, details) VALUES (?, ?, 'BOOK_DELETED', 'Book', ?, ?)`).run(
        newId(),
        user.id,
        id,
        `Deleted book "${book.title}"`
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to delete book." }, { status: 500 });
  }
}
