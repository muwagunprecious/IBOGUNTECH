"use client";

import { PortalShell, NavItem } from "./PortalShell";
import {
  LayoutDashboard,
  BookOpen,
  BookmarkCheck,
  History,
  Bell,
  User,
} from "lucide-react";

const studentNav: NavItem[] = [
  { label: "Overview", href: "/student", icon: <LayoutDashboard className="h-4 w-4" /> },
  { label: "Book Catalogue", href: "/student/catalogue", icon: <BookOpen className="h-4 w-4" /> },
  { label: "My Books", href: "/student/my-books", icon: <BookmarkCheck className="h-4 w-4" /> },
  { label: "Borrowing History", href: "/student/history", icon: <History className="h-4 w-4" /> },
  { label: "Notifications", href: "/student/notifications", icon: <Bell className="h-4 w-4" /> },
  { label: "My Profile", href: "/student/profile", icon: <User className="h-4 w-4" /> },
];

export function StudentLayout({
  title,
  subtitle,
  userName,
  children,
}: {
  title: string;
  subtitle?: string;
  userName: string;
  children: React.ReactNode;
}) {
  return (
    <PortalShell
      title={title}
      subtitle={subtitle}
      userName={userName}
      userRole="STUDENT"
      navItems={studentNav}
    >
      {children}
    </PortalShell>
  );
}
