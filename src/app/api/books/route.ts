import { NextResponse } from "next/server";
import { db, initDatabase, newId, withTransaction } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    initDatabase();
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const sort = searchParams.get("sort")?.trim() || "recent";
    const availableOnly = searchParams.get("availableOnly") === "true";
    const includeArchived = searchParams.get("includeArchived") === "true";

    const conditions: string[] = [];
    const params: (string | number)[] = [];

    if (!includeArchived) {
      conditions.push("b.isArchived = 0");
    }
    if (category && category !== "all") {
      conditions.push("c.slug = ?");
      params.push(category);
    }
    if (q) {
      conditions.push("(b.title LIKE ? OR b.author LIKE ? OR b.isbn LIKE ? OR b.summary LIKE ? OR c.name LIKE ?)");
      const like = `%${q}%`;
      params.push(like, like, like, like, like);
    }

    const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    let orderBySql = "b.createdAt DESC";
    if (sort === "alphabetical") orderBySql = "b.title ASC";
    else if (sort === "most_borrowed") orderBySql = "b.borrowCount DESC";
    else if (sort === "category") orderBySql = "c.name ASC";

    const rows = db
      .prepare(
        `SELECT b.*, c.name as categoryName, c.slug as categorySlug,
                (SELECT COUNT(*) FROM BookCopy bc WHERE bc.bookId = b.id) as totalCopies,
                (SELECT COUNT(*) FROM BookCopy bc WHERE bc.bookId = b.id AND bc.status = 'AVAILABLE') as availableCopies
         FROM Book b
         JOIN Category c ON b.categoryId = c.id
         ${whereSql}
         ORDER BY ${orderBySql}`
      )
      .all(...params) as Record<string, unknown>[];

    const books = rows
      .map((r) => ({
        ...r,
        isArchived: Boolean(r.isArchived),
        featured: Boolean(r.featured),
        category: { id: r.categoryId as string, name: r.categoryName as string, slug: r.categorySlug as string },
      }))
      .filter((b) => (availableOnly ? (b as Record<string, unknown>).availableCopies as number > 0 : true));

    if (sort === "available") {
      books.sort((a, b) => ((b as Record<string, unknown>).availableCopies as number) - ((a as Record<string, unknown>).availableCopies as number));
    }

    return NextResponse.json({ books });
  } catch (error) {
    console.error("GET /api/books error:", error);
    return NextResponse.json({ error: "Failed to fetch books." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    initDatabase();
    const user = await requireAuth(["ADMIN", "LIBRARIAN"]);
    const body = await req.json();

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const author = typeof body.author === "string" ? body.author.trim() : "";
    const isbn = typeof body.isbn === "string" ? body.isbn.trim() : "";
    const publisher = typeof body.publisher === "string" ? body.publisher.trim() : "";
    const publicationYear = Number(body.publicationYear) || new Date().getFullYear();
    const edition = typeof body.edition === "string" ? body.edition.trim() : "1st Edition";
    const language = typeof body.language === "string" ? body.language.trim() : "English";
    const summary = typeof body.summary === "string" ? body.summary.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : summary;
    const coverImage = typeof body.coverImage === "string" ? body.coverImage.trim() : null;
    const shelfLocation = typeof body.shelfLocation === "string" ? body.shelfLocation.trim() : "";
    const categoryId = typeof body.categoryId === "string" ? body.categoryId.trim() : "";
    const numberOfCopies = Math.max(1, Math.min(100, Number(body.numberOfCopies) || 1));
    const accessionPrefix = `OOU-${isbn.replace(/[^A-Za-z0-9]/g, "").slice(-4) || Date.now().toString().slice(-4)}`;
    const featured = body.featured ? 1 : 0;

    if (!title || !author || !isbn || !publisher || !summary || !shelfLocation || !categoryId) {
      return NextResponse.json({ error: "All required book fields must be provided." }, { status: 400 });
    }

    if (db.prepare("SELECT id FROM Book WHERE isbn = ?").get(isbn)) {
      return NextResponse.json({ error: "A book with this ISBN already exists." }, { status: 409 });
    }

    const bookId = newId();
    withTransaction(() => {
      db.prepare(
        `INSERT INTO Book (id, title, author, isbn, publisher, publicationYear, edition, language, summary, description, coverImage, shelfLocation, categoryId, featured)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(bookId, title, author, isbn, publisher, publicationYear, edition, language, summary, description, coverImage, shelfLocation, categoryId, featured);

      const insertCopy = db.prepare(`INSERT INTO BookCopy (id, bookId, accessionNumber, status) VALUES (?, ?, ?, 'AVAILABLE')`);
      for (let i = 1; i <= numberOfCopies; i++) {
        insertCopy.run(newId(), bookId, `${accessionPrefix}-${String(i).padStart(2, "0")}`);
      }

      db.prepare(`INSERT INTO ActivityLog (id, actorId, action, entityType, entityId, details) VALUES (?, ?, 'BOOK_ADDED', 'Book', ?, ?)`).run(
        newId(),
        user.id,
        bookId,
        `Added "${title}" (${numberOfCopies} copies)`
      );
    });

    return NextResponse.json({ book: { id: bookId, title } }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    console.error("POST /api/books error:", error);
    return NextResponse.json({ error: "Failed to create book." }, { status: 500 });
  }
}
