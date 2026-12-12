"use client";

import { PortalShell, NavItem } from "./PortalShell";
import {
  LayoutDashboard,
  BookOpen,
  PlusSquare,
  Inbox,
  BookCheck,
  RotateCcw,
  AlertTriangle,
  Users,
  BarChart3,
  Bell,
  Settings,
} from "lucide-react";

const librarianNav: NavItem[] = [
  { label: "Overview", href: "/librarian", icon: <LayoutDashboard className="h-4 w-4" /> },
  { label: "Book Catalogue", href: "/librarian/books", icon: <BookOpen className="h-4 w-4" /> },
  { label: "Add New Book", href: "/librarian/books/new", icon: <PlusSquare className="h-4 w-4" /> },
  { label: "Borrowing Requests", href: "/librarian/requests", icon: <Inbox className="h-4 w-4" /> },
  { label: "Issued Books", href: "/librarian/issued", icon: <BookCheck className="h-4 w-4" /> },
  { label: "Returned Books", href: "/librarian/returned", icon: <RotateCcw className="h-4 w-4" /> },
  { label: "Overdue Books", href: "/librarian/overdue", icon: <AlertTriangle className="h-4 w-4" /> },
  { label: "Students", href: "/librarian/students", icon: <Users className="h-4 w-4" /> },
  { label: "Reports & Analytics", href: "/librarian/reports", icon: <BarChart3 className="h-4 w-4" /> },
  { label: "Notifications", href: "/librarian/notifications", icon: <Bell className="h-4 w-4" /> },
  { label: "Settings", href: "/librarian/settings", icon: <Settings className="h-4 w-4" /> },
];

export function LibrarianLayout({
  title,
  subtitle,
  userName = "Librarian",
  userRole = "LIBRARIAN",
  children,
}: {
  title: string;
  subtitle?: string;
  userName?: string;
  userRole?: string;
  children: React.ReactNode;
}) {
  return (
    <PortalShell
      title={title}
      subtitle={subtitle}
      userName={userName}
      userRole={userRole}
      navItems={librarianNav}
    >
      {children}
    </PortalShell>
  );
}
