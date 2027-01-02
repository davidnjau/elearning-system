import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  LogOut,
  ShieldCheck,
  UserCircle,
  Users2,
} from "lucide-react";

import { Button } from "../ui/button.js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu.js";

import { BrandMark } from "./brand-mark.js";
import { InitialsAvatar } from "./initials-avatar.js";
import { MobileNavSheet, type MobileNavLink } from "./mobile-nav-sheet.js";

export interface HeaderUser {
  name: string;
  avatarUrl: string | null;
  roles: string[];
}

const NAV_LINKS: MobileNavLink[] = [
  { to: "/courses", label: "Explore courses" },
  { href: "/#how", label: "How it works" },
  { to: "/instructors", label: "Instructors" },
];

export function SiteHeader({
  user,
  onSignOut,
  platformName,
  platformLogoUrl,
}: {
  user?: HeaderUser | null;
  onSignOut?: () => void;
  platformName?: string;
  platformLogoUrl?: string | null;
}) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link to="/" className="brand-mark" aria-label={`${platformName ?? "CENTOP ACADEMY"} home`}>
          <BrandMark name={platformName} logoUrl={platformLogoUrl} />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {NAV_LINKS.map((link) =>
            "href" in link ? (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ) : (
              <Link key={link.to} to={link.to}>
                {link.label}
              </Link>
            ),
          )}
        </nav>
        <div className="header-actions">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="signin-button"
                  aria-label={`${user.name}'s account menu`}
                >
                  <InitialsAvatar name={user.name} />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link to="/profile">
                    <UserCircle size={15} /> My Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/dashboard">
                    <BookOpen size={15} /> My learning
                  </Link>
                </DropdownMenuItem>
                {user.roles.includes("INSTRUCTOR") && (
                  <DropdownMenuItem asChild>
                    <Link to="/teach">
                      <GraduationCap size={15} /> Instructor studio
                    </Link>
                  </DropdownMenuItem>
                )}
                {user.roles.includes("INSTRUCTOR") && !user.roles.includes("ADMIN") && (
                  <DropdownMenuItem asChild>
                    <Link to="/cohorts">
                      <Users2 size={15} /> Cohorts
                    </Link>
                  </DropdownMenuItem>
                )}
                {user.roles.includes("ADMIN") && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin">
                      <ShieldCheck size={15} /> Admin
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={onSignOut}>
                  <LogOut size={15} /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button variant="ghost" className="signin-button" asChild>
              <a href="/sign-in">Sign in</a>
            </Button>
          )}
          <Button className="header-cta" asChild>
            <Link to="/courses">
              Find your course <ArrowRight size={15} />
            </Link>
          </Button>
          <MobileNavSheet links={NAV_LINKS} user={user} onSignOut={onSignOut} />
        </div>
      </div>
    </header>
  );
}
