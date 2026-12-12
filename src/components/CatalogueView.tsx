"use client";

import { useState, useMemo } from "react";
import { BOOKS, CATEGORIES } from "@/lib/mockData";
import { BookCard } from "./BookCard";
import { Search, SlidersHorizontal, BookOpen } from "lucide-react";

export function CatalogueView({
  initialCategory = "all",
  initialSort = "recent",
  basePath = "/books",
}: {
  initialCategory?: string;
  initialSort?: string;
  basePath?: string;
}) {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState(initialSort);
  const [availableOnly, setAvailableOnly] = useState(false);

  const books = useMemo(() => {
    const query = q.trim().toLowerCase();
    let filtered = BOOKS.filter((b) => {
      if (category !== "all" && b.categorySlug !== category) return false;
      if (availableOnly && b.availableCopies < 1) return false;
      if (query) {
        return (
          b.title.toLowerCase().includes(query) ||
          b.author.toLowerCase().includes(query) ||
          b.isbn.toLowerCase().includes(query) ||
          b.categoryName.toLowerCase().includes(query)
        );
      }
      return true;
    });

    if (sort === "alphabetical") {
      filtered = [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sort === "most_borrowed") {
      filtered = [...filtered].sort((a, b) => b.borrowCount - a.borrowCount);
    } else if (sort === "available") {
      filtered = [...filtered].sort((a, b) => b.availableCopies - a.availableCopies);
    } else if (sort === "category") {
      filtered = [...filtered].sort((a, b) => a.categoryName.localeCompare(b.categoryName));
    }

    return filtered;
  }, [q, category, sort, availableOnly]);

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-[#EAE7E1] bg-[#FFFFFF] p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-5 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#85817B]" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by title, author, ISBN, or keywords..."
              className="w-full rounded-xl border border-[#EAE7E1] bg-[#FAF9F6] pl-10 pr-4 py-2.5 text-sm text-[#242323] focus:border-[#54212B] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-[#EAE7E1] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#242323] focus:border-[#54212B] focus:outline-none"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full rounded-xl border border-[#EAE7E1] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#242323] focus:border-[#54212B] focus:outline-none"
            >
              <option value="recent">Recently Added</option>
              <option value="alphabetical">Alphabetical</option>
              <option value="most_borrowed">Most Borrowed</option>
              <option value="available">Available First</option>
              <option value="category">By Category</option>
            </select>
          </div>

          <div className="md:col-span-2 flex items-center">
            <label className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#242323] cursor-pointer">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="h-4 w-4 accent-[#54212B]"
              />
              Available Only
            </label>
          </div>
        </div>
      </div>

      {books.length === 0 ? (
        <div className="rounded-2xl border border-[#EAE7E1] bg-[#FFFFFF] py-20 text-center px-6">
          <BookOpen className="mx-auto h-10 w-10 text-[#B4935A] mb-4" strokeWidth={1.25} />
          <h3 className="font-display text-2xl font-semibold text-[#242323]">No Volumes Found</h3>
          <p className="mt-2 text-sm text-[#85817B] max-w-md mx-auto">
            We could not find any books matching your current search or filter criteria.
          </p>
          <button
            onClick={() => {
              setQ("");
              setCategory("all");
              setAvailableOnly(false);
            }}
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#242323] px-5 py-2.5 text-xs uppercase tracking-[0.14em] text-[#242323] hover:bg-[#242323] hover:text-[#FAF9F6] transition-colors"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-7">
          {books.map((book) => (
            <BookCard
              key={book.id}
              id={book.id}
              title={book.title}
              author={book.author}
              coverImage={book.coverImage}
              category={{ name: book.categoryName, slug: book.categorySlug }}
              totalCopies={book.totalCopies}
              availableCopies={book.availableCopies}
              href={`${basePath}/${book.id}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
