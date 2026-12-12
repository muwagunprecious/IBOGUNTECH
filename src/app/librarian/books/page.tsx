"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { LibrarianLayout } from "@/components/LibrarianLayout";
import { Plus, Search, Archive, Trash2, CopyPlus } from "lucide-react";

interface BookItem {
  id: string;
  title: string;
  author: string;
  isbn: string;
  shelfLocation: string;
  isArchived: boolean;
  totalCopies: number;
  availableCopies: number;
  category: { name: string };
}

export default function LibrarianBooksPage() {
  const [books, setBooks] = useState<BookItem[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadBooks = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ includeArchived: "true" });
    if (q) params.set("q", q);
    const res = await fetch(`/api/books?${params.toString()}`);
    const data = await res.json();
    setBooks(data.books || []);
    setLoading(false);
  }, [q]);

  useEffect(() => {
    const t = setTimeout(loadBooks, 250);
    return () => clearTimeout(t);
  }, [loadBooks]);

  async function handleAddCopy(bookId: string) {
    setFeedback(null);
    const res = await fetch(`/api/books/${bookId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ addCopies: 1 }),
    });
    if (res.ok) {
      setFeedback("Added 1 new physical copy to inventory.");
      loadBooks();
    }
  }

  async function handleToggleArchive(book: BookItem) {
    setFeedback(null);
    const res = await fetch(`/api/books/${book.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: !book.isArchived }),
    });
    if (res.ok) {
      setFeedback(book.isArchived ? "Book restored to catalogue." : "Book archived.");
      loadBooks();
    }
  }

  async function handleDelete(bookId: string) {
    setFeedback(null);
    const res = await fetch(`/api/books/${bookId}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Could not delete book.");
    } else {
      setFeedback("Book deleted.");
      loadBooks();
    }
  }

  return (
    <LibrarianLayout
      title="Book Catalogue & Inventory"
      subtitle="Manage titles, physical copies, shelf locations, and archival status."
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#82776B]" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search catalogue by title, author, or ISBN..."
              className="w-full border border-[#D6CEC2] bg-[#F8F5EF] pl-10 pr-4 py-2.5 text-sm focus:border-[#54212B] focus:outline-none"
            />
          </div>

          <Link
            href="/librarian/books/new"
            className="inline-flex items-center gap-2 bg-[#54212B] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F5EF] hover:bg-[#3D161E]"
          >
            <Plus className="h-4 w-4 text-[#B4935A]" />
            Add New Book
          </Link>
        </div>

        {feedback && (
          <div className="border border-[#B4935A] bg-[#EFE9DE] px-4 py-3 text-sm text-[#292522]">
            {feedback}
          </div>
        )}

        <div className="overflow-x-auto border border-[#E2D9C8] bg-[#F8F5EF]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2D9C8] bg-[#EFE9DE]/70 text-[11px] uppercase tracking-[0.14em] text-[#30221D]">
              <tr>
                <th className="px-5 py-3.5">Title & Author</th>
                <th className="px-5 py-3.5">ISBN</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Shelf</th>
                <th className="px-5 py-3.5">Inventory</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2D9C8]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[#82776B]">
                    Loading catalogue...
                  </td>
                </tr>
              ) : books.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[#82776B]">
                    No books found.
                  </td>
                </tr>
              ) : (
                books.map((book) => (
                  <tr key={book.id} className="hover:bg-[#EFE9DE]/30">
                    <td className="px-5 py-4">
                      <Link
                        href={`/books/${book.id}`}
                        className="font-serif font-medium text-[#292522] hover:text-[#54212B]"
                      >
                        {book.title}
                      </Link>
                      <p className="text-xs text-[#82776B]">{book.author}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#82776B]">{book.isbn}</td>
                    <td className="px-5 py-4 text-xs text-[#292522]">{book.category.name}</td>
                    <td className="px-5 py-4 text-xs text-[#82776B]">{book.shelfLocation}</td>
                    <td className="px-5 py-4 text-xs">
                      <span
                        className={
                          book.availableCopies > 0 ? "text-[#526C55] font-medium" : "text-[#A44740] font-medium"
                        }
                      >
                        {book.availableCopies}
                      </span>{" "}
                      / {book.totalCopies} available
                    </td>
                    <td className="px-5 py-4 text-right space-x-3">
                      <button
                        onClick={() => handleAddCopy(book.id)}
                        title="Add 1 Copy"
                        className="inline-flex items-center gap-1 text-xs text-[#54212B] hover:underline"
                      >
                        <CopyPlus className="h-3.5 w-3.5" /> +Copy
                      </button>
                      <button
                        onClick={() => handleToggleArchive(book)}
                        title="Archive / Restore"
                        className="inline-flex items-center gap-1 text-xs text-[#82776B] hover:text-[#292522]"
                      >
                        <Archive className="h-3.5 w-3.5" />
                        {book.isArchived ? "Restore" : "Archive"}
                      </button>
                      <button
                        onClick={() => handleDelete(book.id)}
                        title="Delete Book"
                        className="inline-flex items-center gap-1 text-xs text-[#A44740] hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </LibrarianLayout>
  );
}
