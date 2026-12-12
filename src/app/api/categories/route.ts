import { NextResponse } from "next/server";
import { db, initDatabase } from "@/lib/db";

export async function GET() {
  try {
    initDatabase();
    const categories = db
      .prepare(
        `SELECT c.*, (SELECT COUNT(*) FROM Book b WHERE b.categoryId = c.id AND b.isArchived = 0) as bookCount
         FROM Category c
         ORDER BY c.name ASC`
      )
      .all() as { id: string; name: string; slug: string; description: string | null; bookCount: number }[];

    return NextResponse.json({
      categories: categories.map((c) => ({
        ...c,
        _count: { books: c.bookCount },
      })),
    });
  } catch (error) {
    console.error("GET /api/categories error:", error);
    return NextResponse.json({ error: "Failed to fetch categories." }, { status: 500 });
  }
}
