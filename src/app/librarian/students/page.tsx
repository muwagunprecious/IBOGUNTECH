"use client";

import { useEffect, useState, useCallback } from "react";
import { LibrarianLayout } from "@/components/LibrarianLayout";
import { Search } from "lucide-react";

interface StudentRow {
  id: string;
  email: string;
  status: string;
  activeBorrowed: number;
  totalBorrowed: number;
  overdueCount: number;
  profile: {
    fullName: string;
    matricNumber: string;
    department: string;
    faculty: string;
    level: string;
    phone: string | null;
  } | null;
}

export default function LibrarianStudentsPage() {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    const params = q ? `?q=${encodeURIComponent(q)}` : "";
    const res = await fetch(`/api/students${params}`);
    const data = await res.json();
    setStudents(data.students || []);
  }, [q]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  async function toggleStatus(student: StudentRow) {
    const nextStatus = student.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    await fetch(`/api/students/${student.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    load();
  }

  return (
    <LibrarianLayout
      title="Student Directory"
      subtitle="Search registered students, monitor active borrowings, and manage account status."
    >
      <div className="space-y-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#82776B]" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, matric number, or department..."
            className="w-full border border-[#D6CEC2] bg-[#F8F5EF] pl-10 pr-4 py-2.5 text-sm focus:border-[#54212B] focus:outline-none"
          />
        </div>

        <div className="overflow-x-auto border border-[#E2D9C8] bg-[#F8F5EF]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2D9C8] bg-[#EFE9DE]/70 text-[11px] uppercase tracking-[0.14em] text-[#30221D]">
              <tr>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Department & Level</th>
                <th className="px-5 py-3.5">Active / Total</th>
                <th className="px-5 py-3.5">Overdue</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2D9C8]">
              {students.map((s) => (
                <tr key={s.id} className="hover:bg-[#EFE9DE]/30">
                  <td className="px-5 py-4">
                    <p className="font-medium text-[#292522]">{s.profile?.fullName || s.email}</p>
                    <p className="text-xs text-[#82776B]">
                      {s.profile?.matricNumber} • {s.email}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-xs text-[#292522]">
                    {s.profile?.department}
                    <span className="block text-[#82776B]">{s.profile?.level}</span>
                  </td>
                  <td className="px-5 py-4 text-xs text-[#292522]">
                    {s.activeBorrowed} active / {s.totalBorrowed} total
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`text-xs font-medium ${
                        s.overdueCount > 0 ? "text-[#A44740]" : "text-[#526C55]"
                      }`}
                    >
                      {s.overdueCount}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-block px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.1em] ${
                        s.status === "ACTIVE"
                          ? "bg-[#526C55]/15 text-[#526C55]"
                          : "bg-[#A44740]/15 text-[#A44740]"
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => toggleStatus(s)}
                      className="text-xs text-[#54212B] hover:underline"
                    >
                      {s.status === "ACTIVE" ? "Suspend" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </LibrarianLayout>
  );
}
