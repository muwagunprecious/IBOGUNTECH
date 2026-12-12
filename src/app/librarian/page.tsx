"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LibrarianLayout } from "@/components/LibrarianLayout";
import { formatDate } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

interface DashboardData {
  stats: {
    totalBooks: number;
    totalCopies: number;
    availableCopies: number;
    issuedCopies: number;
    pendingRequests: number;
    currentlyIssued: number;
    overdueBooks: number;
    totalStudents: number;
    returnedThisMonth: number;
  };
  recentActivities: { id: string; action: string; details: string; createdAt: string }[];
  charts: {
    topBooks: { name: string; borrows: number }[];
    popularCategories: { name: string; books: number; borrows: number }[];
  };
}

export default function LibrarianOverviewPage() {
  const [userName, setUserName] = useState("Librarian");
  const [userRole, setUserRole] = useState("LIBRARIAN");
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((d) => {
        if (d.user) {
          setUserName(d.user.librarianProfile?.fullName || d.user.email);
          setUserRole(d.user.role);
        }
      });

    fetch("/api/dashboard")
      .then((res) => res.json())
      .then((d) => setData(d))
      .catch(() => {});
  }, []);

  const stats = data?.stats;

  return (
    <LibrarianLayout
      title="Library Administration"
      subtitle="Real-time circulation, inventory, and scholarly activity overview."
      userName={userName}
      userRole={userRole}
    >
      <div className="space-y-10">
        {/* Operational Statistics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="border border-[#E2D9C8] bg-[#EFE9DE]/50 p-5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#82776B]">Registered Titles</p>
            <p className="mt-2 font-serif text-3xl font-medium text-[#292522]">
              {stats?.totalBooks ?? "—"}
            </p>
            <p className="mt-1 text-xs text-[#82776B]">{stats?.totalCopies ?? 0} total copies</p>
          </div>
          <div className="border border-[#E2D9C8] bg-[#EFE9DE]/50 p-5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#82776B]">Available Copies</p>
            <p className="mt-2 font-serif text-3xl font-medium text-[#526C55]">
              {stats?.availableCopies ?? "—"}
            </p>
            <p className="mt-1 text-xs text-[#82776B]">{stats?.currentlyIssued ?? 0} currently issued</p>
          </div>
          <Link
            href="/librarian/requests"
            className="border border-[#E2D9C8] bg-[#EFE9DE]/50 p-5 hover:border-[#B4935A] transition-colors"
          >
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#82776B]">Pending Requests</p>
            <p className="mt-2 font-serif text-3xl font-medium text-[#B47C39]">
              {stats?.pendingRequests ?? "—"}
            </p>
            <p className="mt-1 text-xs text-[#54212B]">Review queue →</p>
          </Link>
          <Link
            href="/librarian/overdue"
            className="border border-[#E2D9C8] bg-[#EFE9DE]/50 p-5 hover:border-[#A44740] transition-colors"
          >
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#82776B]">Overdue Books</p>
            <p className="mt-2 font-serif text-3xl font-medium text-[#A44740]">
              {stats?.overdueBooks ?? "—"}
            </p>
            <p className="mt-1 text-xs text-[#82776B]">{stats?.returnedThisMonth ?? 0} returned this month</p>
          </Link>
        </div>

        {/* Analytical Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="border border-[#E2D9C8] bg-[#F8F5EF] p-6">
            <h2 className="font-serif text-xl font-medium text-[#292522] mb-6">
              Most Borrowed Volumes
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.charts?.topBooks || []} margin={{ left: -15 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2D9C8" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#82776B" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#82776B" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#F8F5EF",
                      borderColor: "#E2D9C8",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="borrows" fill="#54212B" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="border border-[#E2D9C8] bg-[#F8F5EF] p-6">
            <h2 className="font-serif text-xl font-medium text-[#292522] mb-6">
              Popular Academic Categories
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.charts?.popularCategories || []} margin={{ left: -15 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2D9C8" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#82776B" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#82776B" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#F8F5EF",
                      borderColor: "#E2D9C8",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="borrows" fill="#B4935A" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <section className="border border-[#E2D9C8] bg-[#F8F5EF] p-6">
          <h2 className="font-serif text-xl font-medium text-[#292522] mb-4">
            Recent Circulation Activity
          </h2>
          <div className="divide-y divide-[#E2D9C8]">
            {(data?.recentActivities || []).map((act) => (
              <div key={act.id} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#B4935A] mr-3">
                    {act.action.replace(/_/g, " ")}
                  </span>
                  <span className="text-sm text-[#292522]">{act.details}</span>
                </div>
                <span className="text-xs text-[#82776B] shrink-0">{formatDate(act.createdAt)}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </LibrarianLayout>
  );
}
