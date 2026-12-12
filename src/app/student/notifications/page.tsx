"use client";

import { useEffect, useState } from "react";
import { StudentLayout } from "@/components/StudentLayout";
import { formatDate } from "@/lib/utils";
import { Bell, CheckCheck } from "lucide-react";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export default function StudentNotificationsPage() {
  const [userName, setUserName] = useState("Student");
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  async function load() {
    const [meRes, nRes] = await Promise.all([fetch("/api/auth/me"), fetch("/api/notifications")]);
    const me = await meRes.json();
    if (me.user?.studentProfile?.fullName) setUserName(me.user.studentProfile.fullName);
    const nData = await nRes.json();
    setNotifications(nData.notifications || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function markAllRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllRead: true }),
    });
    load();
  }

  return (
    <StudentLayout
      title="Notifications"
      subtitle="Updates on your borrowing requests, approvals, and return deadlines."
      userName={userName}
    >
      <div className="space-y-6">
        <div className="flex justify-end">
          <button
            onClick={markAllRead}
            className="inline-flex items-center gap-2 border border-[#30221D] px-4 py-2 text-xs uppercase tracking-[0.14em] text-[#30221D] hover:bg-[#30221D] hover:text-[#F8F5EF] transition-colors"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark All Read
          </button>
        </div>

        {notifications.length === 0 ? (
          <div className="border border-[#E2D9C8] bg-[#EFE9DE]/30 p-12 text-center">
            <Bell className="mx-auto h-8 w-8 text-[#B4935A] mb-3" strokeWidth={1.25} />
            <p className="text-sm text-[#82776B]">You have no notifications.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#E2D9C8] border border-[#E2D9C8] bg-[#F8F5EF]">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`p-5 flex items-start justify-between gap-4 ${
                  !n.isRead ? "bg-[#EFE9DE]/60" : ""
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    {!n.isRead && <span className="h-2 w-2 rounded-full bg-[#54212B]" />}
                    <h3 className="font-serif text-base font-medium text-[#292522]">{n.title}</h3>
                  </div>
                  <p className="mt-1 text-sm text-[#82776B]">{n.message}</p>
                </div>
                <span className="text-xs text-[#82776B] shrink-0">{formatDate(n.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
