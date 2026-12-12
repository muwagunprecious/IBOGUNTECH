"use client";

import Link from "next/link";
import { useState } from "react";
import { BookMarked, Menu, X } from "lucide-react";

export function Navbar({
  user,
}: {
  user?: { role: string; name?: string } | null;
}) {
  const [open, setOpen] = useState(false);

  const portalHref =
    user?.role === "STUDENT"
      ? "/student"
      : user?.role === "LIBRARIAN" || user?.role === "ADMIN"
      ? "/librarian"
      : "/login";

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2D9C8] bg-[#F8F5EF]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center border border-[#B4935A]/60 bg-[#54212B] text-[#F8F5EF]">
            <BookMarked className="h-5 w-5 text-[#B4935A]" strokeWidth={1.5} />
          </div>
          <div>
            <span className="block font-serif text-lg font-semibold tracking-tight text-[#292522]">
              OOU Library
            </span>
            <span className="block text-[10px] uppercase tracking-[0.2em] text-[#82776B]">
              University Digital Archive
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#292522]">
          <Link href="/catalogue" className="hover:text-[#54212B] transition-colors">
            Collection
          </Link>
          <Link href="/#categories" className="hover:text-[#54212B] transition-colors">
            Disciplines
          </Link>
          <Link href="/#how-it-works" className="hover:text-[#54212B] transition-colors">
            Borrowing Guide
          </Link>
          {user ? (
            <Link
              href={portalHref}
              className="bg-[#54212B] px-5 py-2.5 text-xs uppercase tracking-[0.14em] text-[#F8F5EF] hover:bg-[#3D161E] transition-colors"
            >
              Enter Portal
            </Link>
          ) : (
            <div className="flex items-center gap-4">
              <Link
                href="/login"
                className="text-sm text-[#292522] hover:text-[#54212B] transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="bg-[#54212B] px-5 py-2.5 text-xs uppercase tracking-[0.14em] text-[#F8F5EF] hover:bg-[#3D161E] transition-colors"
              >
                Student Registration
              </Link>
            </div>
          )}
        </nav>

        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 text-[#292522]"
          aria-label="Toggle Menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-[#E2D9C8] bg-[#F8F5EF] px-6 py-5 space-y-4">
          <Link href="/catalogue" onClick={() => setOpen(false)} className="block text-sm font-medium">
            Collection
          </Link>
          <Link href="/#categories" onClick={() => setOpen(false)} className="block text-sm font-medium">
            Disciplines
          </Link>
          <Link href="/#how-it-works" onClick={() => setOpen(false)} className="block text-sm font-medium">
            Borrowing Guide
          </Link>
          {user ? (
            <Link
              href={portalHref}
              onClick={() => setOpen(false)}
              className="block w-full bg-[#54212B] px-5 py-3 text-center text-xs uppercase tracking-[0.14em] text-[#F8F5EF]"
            >
              Enter Portal
            </Link>
          ) : (
            <div className="space-y-2 pt-2 border-t border-[#E2D9C8]">
              <Link href="/login" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium">
                Sign In
              </Link>
              <Link
                href="/register"
                onClick={() => setOpen(false)}
                className="block w-full bg-[#54212B] px-5 py-3 text-center text-xs uppercase tracking-[0.14em] text-[#F8F5EF]"
              >
                Student Registration
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
