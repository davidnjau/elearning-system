import type { ReactNode } from "react";

import { SiteFooter, type SiteFooterProps } from "./site-footer.js";
import { SiteHeader, type HeaderUser } from "./site-header.js";

export function PageFrame({
  children,
  onNewsletterSubmit,
  user,
  onSignOut,
}: {
  children: ReactNode;
  user?: HeaderUser | null;
  onSignOut?: () => void;
} & SiteFooterProps) {
  return (
    <>
      <SiteHeader user={user} onSignOut={onSignOut} />
      <main>{children}</main>
      <SiteFooter onNewsletterSubmit={onNewsletterSubmit} />
    </>
  );
}
