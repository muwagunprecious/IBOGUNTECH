"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  BookMarked,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

export function PortalShell({
  title,
  subtitle,
  userName,
  userRole,
  navItems,
  children,
}: {
  title: string;
  subtitle?: string;
  userName: string;
  userRole: string;
  navItems: NavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetch("/api/notifications")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.unreadCount === "number") {
          setUnreadCount(data.unreadCount);
        }
      })
      .catch(() => {});
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const notificationsHref =
    userRole === "STUDENT" ? "/student/notifications" : "/librarian/notifications";

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#292522] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-[#30221D] text-[#F8F5EF] border-r border-[#44322B]">
        <div className="flex items-center gap-3 px-6 py-6 border-b border-[#44322B]">
          <div className="flex h-10 w-10 items-center justify-center border border-[#B4935A]/60 bg-[#54212B]">
            <BookMarked className="h-5 w-5 text-[#B4935A]" strokeWidth={1.5} />
          </div>
          <div>
            <Link href="/" className="block font-serif text-lg font-semibold tracking-tight text-[#F8F5EF]">
              OOU Library
            </Link>
            <span className="block text-[10px] uppercase tracking-[0.2em] text-[#B4935A]">
              {userRole === "STUDENT" ? "Student Portal" : userRole === "ADMIN" ? "Administrator" : "Librarian Desk"}
            </span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1">
          {navItems.map((item) => {
            const isActive =
              item.href === "/student" || item.href === "/librarian"
                ? pathname === item.href
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-4 py-3 text-sm transition-colors ${
                  isActive
                    ? "bg-[#54212B] text-[#F8F5EF] border-l-2 border-[#B4935A] font-medium"
                    : "text-[#D6CEC2] hover:bg-[#3B2B25] hover:text-[#F8F5EF]"
                }`}
              >
                <span className="flex items-center gap-3">
                  <span className={isActive ? "text-[#B4935A]" : "text-[#82776B]"}>
                    {item.icon}
                  </span>
                  {item.label}
                </span>
                {isActive && <ChevronRight className="h-3.5 w-3.5 text-[#B4935A]" />}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#44322B] p-5">
          <div className="mb-4">
            <p className="text-sm font-medium text-[#F8F5EF] truncate">{userName}</p>
            <p className="text-xs uppercase tracking-[0.14em] text-[#B4935A] mt-0.5">
              {userRole}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 border border-[#4D3A33] py-2.5 text-xs uppercase tracking-[0.14em] text-[#D6CEC2] hover:bg-[#54212B] hover:text-[#F8F5EF] hover:border-[#54212B] transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#292522]/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col bg-[#30221D] text-[#F8F5EF]">
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#44322B]">
              <span className="font-serif text-lg font-semibold">OOU Library</span>
              <button onClick={() => setSidebarOpen(false)} className="text-[#D6CEC2]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-1">
              {navItems.map((item) => {
                const isActive =
                  item.href === "/student" || item.href === "/librarian"
                    ? pathname === item.href
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 text-sm ${
                      isActive
                        ? "bg-[#54212B] text-[#F8F5EF] border-l-2 border-[#B4935A]"
                        : "text-[#D6CEC2] hover:bg-[#3B2B25]"
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-[#44322B] p-5">
              <button
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 border border-[#4D3A33] py-2.5 text-xs uppercase tracking-[0.14em] text-[#D6CEC2]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E2D9C8] bg-[#F8F5EF]/95 backdrop-blur-sm px-6 py-4 no-print">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-[#292522] border border-[#E2D9C8]"
              aria-label="Open Navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-serif text-xl sm:text-2xl font-medium text-[#292522]">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs sm:text-sm text-[#82776B]">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href={notificationsHref}
              className="relative p-2.5 border border-[#E2D9C8] bg-[#EFE9DE]/60 hover:border-[#B4935A] transition-colors"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4 text-[#292522]" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center bg-[#54212B] px-1 text-[10px] font-medium text-[#F8F5EF]">
                  {unreadCount}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
