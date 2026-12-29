import { PageFrame } from "@centop/ui";
import { useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useEffect } from "react";

import { useMe } from "../features/auth/hooks/use-me.js";
import { useSignOut } from "../features/auth/hooks/use-sign-out.js";
import { useNewsletterSubscribe } from "../features/newsletter/hooks/use-newsletter-subscribe.js";
import { usePlatformSettings } from "../features/platform/hooks/use-platform-settings.js";

// Back/forward restores a full in-memory snapshot of the page, bypassing the
// usual render/refetch cycle — stale enrollment/progress state can linger
// until something else happens to trigger a refetch. Force one on restore.
function useRefetchOnBfcacheRestore() {
  const queryClient = useQueryClient();
  useEffect(() => {
    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) {
        void queryClient.invalidateQueries();
      }
    }
    window.addEventListener("pageshow", handlePageShow);
    return () => {
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, [queryClient]);
}

export function AppPageFrame({ children }: { children: ReactNode }) {
  const subscribe = useNewsletterSubscribe();
  const { data: user } = useMe();
  const { data: platformSettings } = usePlatformSettings();
  const signOut = useSignOut();
  useRefetchOnBfcacheRestore();

  return (
    <PageFrame
      onNewsletterSubmit={subscribe}
      user={user}
      onSignOut={signOut}
      platformName={platformSettings.name}
      platformLogoUrl={platformSettings.logoUrl}
    >
      {children}
    </PageFrame>
  );
}
