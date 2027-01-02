import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Building2,
  FileText,
  GraduationCap,
  LayoutDashboard,
  MessageCircle,
  QrCode,
  Receipt,
  Settings,
  Users,
  Wallet,
} from "lucide-react";

const LINKS = [
  { to: "/admin" as const, icon: LayoutDashboard, label: "Overview" },
  { to: "/admin/applications" as const, icon: FileText, label: "Applications" },
  { to: "/admin/instructors" as const, icon: GraduationCap, label: "Instructors" },
  { to: "/admin/learners" as const, icon: Users, label: "Learners" },
  { to: "/admin/courses" as const, icon: BookOpen, label: "Courses" },
  { to: "/admin/partners" as const, icon: Building2, label: "Partners" },
  { to: "/admin/payments" as const, icon: Receipt, label: "Payments" },
  { to: "/admin/whatsapp" as const, icon: MessageCircle, label: "WhatsApp broadcasts" },
  { to: "/admin/link-whatsapp" as const, icon: QrCode, label: "Link WhatsApp" },
  { to: "/admin/finances" as const, icon: Wallet, label: "Finances" },
  { to: "/admin/settings" as const, icon: Settings, label: "Platform settings" },
];

export function AdminSidebar() {
  return (
    <aside className="admin-shell-sidebar">
      <nav className="admin-shell-nav" aria-label="Admin sections">
        {LINKS.map(({ to, icon: Icon, label }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: to === "/admin" }}
            activeProps={{ className: "is-active" }}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
