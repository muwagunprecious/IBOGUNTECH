"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookMarked, ArrowRight } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: "",
    matricNumber: "",
    email: "",
    department: "",
    faculty: "",
    level: "100 Level",
    phone: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        setLoading(false);
        return;
      }
      router.push("/student");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F5EF] py-12 px-6">
      <div className="mx-auto w-full max-w-xl">
        <Link href="/" className="flex items-center justify-center gap-3 mb-10">
          <div className="flex h-11 w-11 items-center justify-center border border-[#B4935A]/60 bg-[#54212B]">
            <BookMarked className="h-5 w-5 text-[#B4935A]" strokeWidth={1.5} />
          </div>
          <div>
            <span className="block font-serif text-xl font-semibold text-[#292522]">
              OOU Library
            </span>
            <span className="block text-[10px] uppercase tracking-[0.2em] text-[#82776B]">
              Student Registration
            </span>
          </div>
        </Link>

        <div className="border border-[#E2D9C8] bg-[#EFE9DE]/60 p-8 sm:p-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#B4935A] mb-2">
            Academic Membership
          </p>
          <h1 className="font-serif text-3xl font-medium text-[#292522] mb-2">
            Create Student Account
          </h1>
          <p className="text-sm text-[#82776B] mb-8">
            Register with your university matriculation details to borrow books and track deadlines.
          </p>

          {error && (
            <div className="mb-6 border border-[#A44740]/40 bg-[#A44740]/10 px-4 py-3 text-sm text-[#A44740]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#30221D] mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Adebayo Oluwaseun"
                  className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-3 text-sm focus:border-[#54212B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#30221D] mb-2">
                  Matriculation No. *
                </label>
                <input
                  type="text"
                  required
                  value={form.matricNumber}
                  onChange={(e) => setForm({ ...form, matricNumber: e.target.value })}
                  placeholder="SCI/22/23/0142"
                  className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-3 text-sm uppercase focus:border-[#54212B] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#30221D] mb-2">
                  University Email *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@ooulibrary.edu.ng"
                  className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-3 text-sm focus:border-[#54212B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#30221D] mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+234 800 000 0000"
                  className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-3 text-sm focus:border-[#54212B] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#30221D] mb-2">
                  Faculty *
                </label>
                <input
                  type="text"
                  required
                  value={form.faculty}
                  onChange={(e) => setForm({ ...form, faculty: e.target.value })}
                  placeholder="Faculty of Science"
                  className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-3 text-sm focus:border-[#54212B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#30221D] mb-2">
                  Department *
                </label>
                <input
                  type="text"
                  required
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  placeholder="Computer Science"
                  className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-3 text-sm focus:border-[#54212B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#30221D] mb-2">
                  Level *
                </label>
                <select
                  value={form.level}
                  onChange={(e) => setForm({ ...form, level: e.target.value })}
                  className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-3 text-sm focus:border-[#54212B] focus:outline-none"
                >
                  <option>100 Level</option>
                  <option>200 Level</option>
                  <option>300 Level</option>
                  <option>400 Level</option>
                  <option>500 Level</option>
                  <option>Postgraduate</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#30221D] mb-2">
                Password (min. 8 characters) *
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-3 text-sm focus:border-[#54212B] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 bg-[#54212B] py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#F8F5EF] hover:bg-[#3D161E] disabled:opacity-60 transition-colors"
            >
              {loading ? "Creating Account..." : "Complete Registration"}
              <ArrowRight className="h-4 w-4 text-[#B4935A]" />
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-[#E2D9C8] text-center text-sm text-[#82776B]">
            Already registered?{" "}
            <Link href="/login" className="font-medium text-[#54212B] hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
