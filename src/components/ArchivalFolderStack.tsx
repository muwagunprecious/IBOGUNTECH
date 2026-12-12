"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface FolderBook {
  id: string;
  title: string;
  author: string;
  categoryName: string;
  availableCopies: number;
  totalCopies: number;
}

const FOLDER_PALETTE = [
  { bg: "#6B0F3B", text: "#FAF9F6", tabAlign: "left-6" },
  { bg: "#E85D22", text: "#FAF9F6", tabAlign: "left-1/3" },
  { bg: "#0E7C66", text: "#FAF9F6", tabAlign: "left-12" },
  { bg: "#DC2626", text: "#FAF9F6", tabAlign: "left-1/4" },
  { bg: "#4C1D95", text: "#FAF9F6", tabAlign: "left-8" },
  { bg: "#1D4ED8", text: "#FAF9F6", tabAlign: "left-1/3" },
  { bg: "#C0267D", text: "#FAF9F6", tabAlign: "left-10" },
  { bg: "#EAB308", text: "#141414", tabAlign: "right-12" },
];

export function ArchivalFolderStack({ books }: { books: FolderBook[] }) {
  const [activeIndex, setActiveIndex] = useState<number>(3);
  const displayBooks = books.slice(0, 8);

  return (
    <div className="mx-auto max-w-5xl pt-6 pb-4">
      <div className="relative flex flex-col">
        {displayBooks.map((book, idx) => {
          const palette = FOLDER_PALETTE[idx % FOLDER_PALETTE.length];
          const isActive = activeIndex === idx;

          return (
            <div
              key={book.id}
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={() => setActiveIndex(idx)}
              style={{ backgroundColor: palette.bg, color: palette.text }}
              className={`relative cursor-pointer rounded-t-xl transition-all duration-300 ease-out shadow-[0_-8px_25px_rgba(0,0,0,0.45)] ${
                idx > 0 ? "-mt-3" : ""
              } ${isActive ? "z-30 -translate-y-2 pb-10" : "z-10 hover:-translate-y-1 pb-4"}`}
            >
              {/* Folder Tab Shoulder */}
              <div
                style={{ backgroundColor: palette.bg }}
                className={`inline-flex items-center gap-2 rounded-t-lg px-5 py-2 -mt-7 ml-6 sm:ml-10 text-xs font-medium tracking-wide shadow-[0_-4px_12px_rgba(0,0,0,0.25)]`}
              >
                <span className="opacity-75 font-mono text-[10px]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="truncate max-w-[180px] sm:max-w-xs">{book.categoryName}</span>
              </div>

              {/* Folder Body */}
              <div className="px-6 sm:px-10 pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg sm:text-2xl font-semibold tracking-tight">
                    {book.title}
                  </h3>
                  <p className="text-xs sm:text-sm opacity-80 mt-0.5">{book.author}</p>
                </div>

                {isActive && (
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-medium opacity-90">
                      {book.availableCopies} of {book.totalCopies} available
                    </span>
                    <Link
                      href={`/books/${book.id}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-black/25 hover:bg-black/40 px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors"
                    >
                      Open Volume
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
