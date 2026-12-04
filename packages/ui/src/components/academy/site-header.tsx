import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, GraduationCap, LogOut, ShieldCheck, Sprout } from "lucide-react";

import { Button } from "../ui/button.js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu.js";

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
}: {
  user?: HeaderUser | null;
  onSignOut?: () => void;
}) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link to="/" className="brand-mark" aria-label="CENTOP ACADEMY home">
          <span className="brand-icon">
            <Sprout size={21} strokeWidth={2.1} />
          </span>
          <span className="brand-name">
            CENTOP<span>ACADEMY</span>
          </span>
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
                {user.roles.includes("ADMIN") && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin/instructors">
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
