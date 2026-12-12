"use client";

import { useEffect, useState } from "react";
import { LibrarianLayout } from "@/components/LibrarianLayout";
import { formatDate } from "@/lib/utils";
import { Bell, CheckCheck } from "lucide-react";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function LibrarianNotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  async function load() {
    const res = await fetch("/api/notifications");
    const d = await res.json();
    setNotifications(d.notifications || []);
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
    <LibrarianLayout
      title="Notifications"
      subtitle="Alerts for new borrowing requests, renewals, and overdue books."
    >
      <div className="space-y-6">
        <div className="flex justify-end">
          <button
            onClick={markAllRead}
            className="inline-flex items-center gap-2 border border-[#30221D] px-4 py-2 text-xs uppercase tracking-[0.14em] text-[#30221D] hover:bg-[#30221D] hover:text-[#F8F5EF]"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark All Read
          </button>
        </div>

        {notifications.length === 0 ? (
          <div className="border border-[#E2D9C8] bg-[#EFE9DE]/30 p-12 text-center">
            <Bell className="mx-auto h-8 w-8 text-[#B4935A] mb-3" strokeWidth={1.25} />
            <p className="text-sm text-[#82776B]">No notifications.</p>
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
                  <h3 className="font-serif text-base font-medium text-[#292522]">{n.title}</h3>
                  <p className="mt-1 text-sm text-[#82776B]">{n.message}</p>
                </div>
                <span className="text-xs text-[#82776B] shrink-0">{formatDate(n.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </LibrarianLayout>
  );
}
