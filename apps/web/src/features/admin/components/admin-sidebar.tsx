import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Building2,
  ChevronDown,
  FileText,
  GraduationCap,
  LayoutDashboard,
  MessageCircle,
  QrCode,
  Receipt,
  Settings,
  Users,
  Users2,
  Wallet,
} from "lucide-react";
import { useState } from "react";

const OVERVIEW_LINK = { to: "/admin" as const, icon: LayoutDashboard, label: "Overview" };

const MID_LINKS = [
  { to: "/admin/applications" as const, icon: FileText, label: "Partnering Applications" },
  { to: "/admin/courses" as const, icon: BookOpen, label: "Courses" },
  { to: "/cohorts" as const, icon: Users2, label: "Cohorts" },
];

const BOTTOM_LINK = {
  to: "/admin/settings" as const,
  icon: Settings,
  label: "Platform settings",
};

const GROUPS = [
  {
    label: "Personnel",
    icon: Users,
    links: [
      { to: "/admin/instructors" as const, icon: GraduationCap, label: "Instructors" },
      { to: "/admin/learners" as const, icon: Users, label: "Learners" },
      { to: "/admin/partners" as const, icon: Building2, label: "Partners" },
    ],
  },
  {
    label: "Finance",
    icon: Wallet,
    links: [
      { to: "/admin/payments" as const, icon: Receipt, label: "Payments" },
      { to: "/admin/finances" as const, icon: Wallet, label: "Finances" },
    ],
  },
  {
    label: "WhatsApp",
    icon: MessageCircle,
    links: [
      { to: "/admin/whatsapp" as const, icon: MessageCircle, label: "Broadcasts" },
      { to: "/admin/link-whatsapp" as const, icon: QrCode, label: "Link WhatsApp" },
    ],
  },
];

function NavLink({
  to,
  icon: Icon,
  label,
}: {
  to: string;
  icon: typeof LayoutDashboard;
  label: string;
}) {
  return (
    <Link
      to={to}
      activeOptions={{ exact: to === "/admin" }}
      activeProps={{ className: "is-active" }}
    >
      <Icon size={16} />
      {label}
    </Link>
  );
}

function NavGroup({ group }: { group: (typeof GROUPS)[number] }) {
  const [open, setOpen] = useState(true);
  const Icon = group.icon;

  return (
    <div className="admin-shell-nav-group">
      <button
        type="button"
        className="admin-shell-nav-group-trigger"
        aria-expanded={open}
        onClick={() => {
          setOpen((prev) => !prev);
        }}
      >
        <Icon size={16} />
        {group.label}
        <ChevronDown size={14} className={open ? "is-open" : undefined} />
      </button>
      {open && (
        <div className="admin-shell-nav-group-items">
          {group.links.map((link) => (
            <NavLink key={link.to} {...link} />
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminSidebar() {
  return (
    <aside className="admin-shell-sidebar">
      <nav className="admin-shell-nav" aria-label="Admin sections">
        <NavLink {...OVERVIEW_LINK} />
        {MID_LINKS.map((link) => (
          <NavLink key={link.to} {...link} />
        ))}
        {GROUPS.map((group) => (
          <NavGroup key={group.label} group={group} />
        ))}
        <NavLink {...BOTTOM_LINK} />
      </nav>
    </aside>
  );
}
