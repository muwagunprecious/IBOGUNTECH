import Link from "next/link";
import { BookOpen } from "lucide-react";

export interface BookCardProps {
  id: string;
  title: string;
  author: string;
  coverImage?: string | null;
  category: { name: string; slug: string };
  availableCopies: number;
  totalCopies: number;
  href?: string;
}

export function BookCard({
  id,
  title,
  author,
  coverImage,
  category,
  availableCopies,
  totalCopies,
  href,
}: BookCardProps) {
  const isAvailable = availableCopies > 0;
  const targetHref = href || `/books/${id}`;

  return (
    <Link
      href={targetHref}
      className="group flex flex-col rounded-2xl bg-[#FFFFFF] border border-[#EAE7E1] overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:border-[#B4935A]/60 hover:shadow-[0_20px_40px_-15px_rgba(36,35,35,0.12)]"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#F0EDE7]">
        {coverImage ? (
          <img
            src={coverImage}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#242323] p-6 text-center text-[#FAF9F6]">
            <BookOpen className="mb-3 h-8 w-8 text-[#B4935A]" strokeWidth={1.5} />
            <span className="font-display text-sm font-semibold leading-snug">{title}</span>
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span className="inline-block rounded-full bg-[#FFFFFF]/95 backdrop-blur-xs px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#242323] border border-[#EAE7E1]">
            {category.name}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <h3 className="font-display text-base sm:text-lg font-semibold leading-snug text-[#242323] group-hover:text-[#54212B] transition-colors line-clamp-2">
            {title}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-[#85817B] line-clamp-1">{author}</p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#EAE7E1] pt-3">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium ${
              isAvailable ? "text-emerald-700" : "text-rose-700"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isAvailable ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
              }`}
            />
            {isAvailable ? "Available" : "Unavailable"}
          </span>
          <span className="text-xs text-[#85817B]">
            {availableCopies}/{totalCopies} copies
          </span>
        </div>
      </div>
    </Link>
  );
}
