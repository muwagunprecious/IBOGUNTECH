"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookMarked, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        setLoading(false);
        return;
      }

      if (data.user.role === "STUDENT") {
        router.push("/student");
      } else {
        router.push("/librarian");
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F5EF] flex flex-col justify-center py-12 px-6">
      <div className="mx-auto w-full max-w-md">
        <Link href="/" className="flex items-center justify-center gap-3 mb-10">
          <div className="flex h-11 w-11 items-center justify-center border border-[#B4935A]/60 bg-[#54212B]">
            <BookMarked className="h-5 w-5 text-[#B4935A]" strokeWidth={1.5} />
          </div>
          <div>
            <span className="block font-serif text-xl font-semibold text-[#292522]">
              OOU Library
            </span>
            <span className="block text-[10px] uppercase tracking-[0.2em] text-[#82776B]">
              University Digital Archive
            </span>
          </div>
        </Link>

        <div className="border border-[#E2D9C8] bg-[#EFE9DE]/60 p-8 sm:p-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#B4935A] mb-2">
            Member Access
          </p>
          <h1 className="font-serif text-3xl font-medium text-[#292522] mb-2">
            Sign In
          </h1>
          <p className="text-sm text-[#82776B] mb-8">
            Enter your university library credentials to access your portal.
          </p>

          {error && (
            <div className="mb-6 border border-[#A44740]/40 bg-[#A44740]/10 px-4 py-3 text-sm text-[#A44740]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#30221D] mb-2">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@ooulibrary.edu.ng"
                className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-3 text-sm text-[#292522] focus:border-[#54212B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#30221D] mb-2">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-3 text-sm text-[#292522] focus:border-[#54212B] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 bg-[#54212B] py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#F8F5EF] hover:bg-[#3D161E] disabled:opacity-60 transition-colors"
            >
              {loading ? "Authenticating..." : "Sign In"}
              <ArrowRight className="h-4 w-4 text-[#B4935A]" />
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-[#E2D9C8] text-center text-sm text-[#82776B]">
            New student?{" "}
            <Link href="/register" className="font-medium text-[#54212B] hover:underline">
              Create a Student Account
            </Link>
          </div>
        </div>

        {/* Demo Credentials Box */}
        <div className="mt-6 border border-[#E2D9C8] bg-[#F8F5EF] p-5 text-xs text-[#82776B] space-y-1.5">
          <p className="font-medium uppercase tracking-[0.14em] text-[#30221D] mb-2">
            Demo Accounts
          </p>
          <p><strong className="text-[#292522]">Student:</strong> student@ooulibrary.edu.ng / Student@2026!</p>
          <p><strong className="text-[#292522]">Librarian:</strong> librarian@ooulibrary.edu.ng / Librarian@2026!</p>
          <p><strong className="text-[#292522]">Admin:</strong> admin@ooulibrary.edu.ng / Admin@2026!</p>
        </div>
      </div>
    </div>
  );
}
