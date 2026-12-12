"use client";

import { useState } from "react";

interface HeroBook {
  id: string;
  title: string;
  author: string;
  coverImage: string | null;
}

export function Hero3DBooks({ books }: { books: HeroBook[] }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -14;
    setTilt({ x, y });
  }

  function handleMouseLeave() {
    setTilt({ x: 0, y: 0 });
  }

  const b1 = books[0] || {
    title: "Things Fall Apart",
    author: "Chinua Achebe",
    coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80",
  };
  const b2 = books[1] || {
    title: "Introduction to Algorithms",
    author: "Thomas H. Cormen",
    coverImage: "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80",
  };
  const b3 = books[2] || {
    title: "Half of a Yellow Sun",
    author: "Chimamanda N. Adichie",
    coverImage: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&q=80",
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative h-[440px] sm:h-[520px] w-full flex items-center justify-center perspective-1200 select-none"
    >
      {/* Soft studio radial glow */}
      <div className="pointer-events-none absolute inset-0 rounded-full bg-radial from-[#B4935A]/15 via-transparent to-transparent blur-2xl" />

      <div
        className="relative w-full h-full flex items-center justify-center preserve-3d transition-transform duration-300 ease-out"
        style={{
          transform: `rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)`,
        }}
      >
        {/* Back Left 3D Book */}
        <div className="absolute left-4 sm:left-10 top-12 z-10 animate-float-medium">
          <div className="relative w-36 sm:w-44 aspect-[2/3] preserve-3d shadow-[0_30px_50px_-15px_rgba(36,35,35,0.35)]">
            <img
              src={b2.coverImage || ""}
              alt={b2.title}
              className="h-full w-full object-cover rounded-r-md border border-[#EAE7E1]"
            />
            {/* 3D Spine */}
            <div
              className="absolute inset-y-0 -left-4 w-4 bg-[#54212B] origin-right rounded-l-sm"
              style={{ transform: "rotateY(-75deg)" }}
            />
          </div>
          <div className="mx-auto mt-6 h-3 w-32 rounded-full bg-[#242323]/15 blur-md" />
        </div>

        {/* Center Hero 3D Book */}
        <div className="relative z-30 animate-float-slow">
          <div className="relative w-48 sm:w-56 aspect-[2/3] preserve-3d shadow-[0_40px_70px_-15px_rgba(36,35,35,0.45)]">
            <img
              src={b1.coverImage || ""}
              alt={b1.title}
              className="h-full w-full object-cover rounded-r-lg border border-[#EAE7E1]"
            />
            {/* 3D Spine */}
            <div
              className="absolute inset-y-0 -left-5 w-5 bg-[#242323] origin-right rounded-l-sm flex items-center justify-center"
              style={{ transform: "rotateY(-78deg)" }}
            >
              <span className="text-[8px] uppercase tracking-widest text-[#B4935A] -rotate-90 whitespace-nowrap">
                OOU ARCHIVE
              </span>
            </div>
            {/* Paper Edge */}
            <div
              className="absolute inset-y-1 -right-2 w-2 bg-[#FAF9F6] border-y border-r border-[#EAE7E1]"
              style={{ transform: "rotateY(65deg)" }}
            />
          </div>
          <div className="mx-auto mt-8 h-4 w-44 rounded-full bg-[#242323]/20 blur-md" />
        </div>

        {/* Back Right 3D Book */}
        <div className="absolute right-4 sm:right-10 bottom-10 z-20 animate-float-fast">
          <div className="relative w-36 sm:w-44 aspect-[2/3] preserve-3d shadow-[0_30px_50px_-15px_rgba(36,35,35,0.35)]">
            <img
              src={b3.coverImage || ""}
              alt={b3.title}
              className="h-full w-full object-cover rounded-r-md border border-[#EAE7E1]"
            />
            {/* 3D Spine */}
            <div
              className="absolute inset-y-0 -left-4 w-4 bg-[#B4935A] origin-right rounded-l-sm"
              style={{ transform: "rotateY(-75deg)" }}
            />
          </div>
          <div className="mx-auto mt-6 h-3 w-32 rounded-full bg-[#242323]/15 blur-md" />
        </div>
      </div>
    </div>
  );
}
