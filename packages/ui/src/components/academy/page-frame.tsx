import type { ReactNode } from "react";

import { SiteFooter, type SiteFooterProps } from "./site-footer.js";
import { SiteHeader, type HeaderUser } from "./site-header.js";

export function PageFrame({
  children,
  onNewsletterSubmit,
  user,
  onSignOut,
  platformName,
  platformLogoUrl,
}: {
  children: ReactNode;
  user?: HeaderUser | null;
  onSignOut?: () => void;
} & SiteFooterProps) {
  return (
    <>
      <SiteHeader
        user={user}
        onSignOut={onSignOut}
        platformName={platformName}
        platformLogoUrl={platformLogoUrl}
      />
      <main>{children}</main>
      <SiteFooter
        onNewsletterSubmit={onNewsletterSubmit}
        platformName={platformName}
        platformLogoUrl={platformLogoUrl}
      />
    </>
  );
}
