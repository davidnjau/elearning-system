import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useState } from "react";

import { Button } from "../ui/button.js";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "../ui/sheet.js";

import type { HeaderUser } from "./site-header.js";

export type MobileNavLink =
  { to: "/courses" | "/instructors"; label: string } | { href: string; label: string };

/**
 * Real shadcn Sheet (focus trap + Esc close from Radix) replacing the
 * prototype's `.desktop-nav.mobile-nav-open` class toggle. Paired with the
 * `@media (max-width: 1023px)` rule in styles.css — see the comment there
 * for why the switchover point moved from 760px to 1024px.
 */
export function MobileNavSheet({
  links,
  user,
  onSignOut,
}: {
  links: MobileNavLink[];
  user?: HeaderUser | null;
  onSignOut?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const close = () => {
    setOpen(false);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="mobile-menu-button" aria-label="Open menu">
          <Menu size={19} />
        </Button>
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        <nav className="mobile-nav-sheet-links" aria-label="Main navigation">
          {links.map((link) =>
            "href" in link ? (
              <a key={link.href} href={link.href} onClick={close}>
                {link.label}
              </a>
            ) : (
              <Link key={link.to} to={link.to} onClick={close}>
                {link.label}
              </Link>
            ),
          )}
          {user && (
            <>
              <Link to="/profile" onClick={close}>
                My Profile
              </Link>
              <Link to="/dashboard" onClick={close}>
                My learning
              </Link>
              {user.roles.includes("INSTRUCTOR") && (
                <Link to="/teach" onClick={close}>
                  Instructor studio
                </Link>
              )}
              {!user.roles.includes("ADMIN") && (
                <Link to="/cohorts" onClick={close}>
                  Cohorts
                </Link>
              )}
              {user.roles.includes("ADMIN") && (
                <Link to="/admin" onClick={close}>
                  Admin
                </Link>
              )}
            </>
          )}
        </nav>
        <div className="mobile-nav-sheet-action">
          {user ? (
            <Button
              variant="outline"
              onClick={() => {
                close();
                onSignOut?.();
              }}
            >
              Sign out
            </Button>
          ) : (
            <Button asChild onClick={close}>
              <a href="/sign-in">Sign in</a>
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
