import { Sprout } from "lucide-react";

export const DEFAULT_PLATFORM_NAME = "CENTOP ACADEMY";

/// Shared by SiteHeader/SiteFooter. The two-tone "CENTOP"+"ACADEMY" styling
/// only applies to the default name — a custom admin-set name renders as a
/// single span, since there's no general way to split an arbitrary string
/// the same way.
export function BrandMark({
  name = DEFAULT_PLATFORM_NAME,
  logoUrl = null,
}: {
  name?: string;
  logoUrl?: string | null;
}) {
  return (
    <>
      <span className="brand-icon">
        {logoUrl ? (
          <img src={logoUrl} alt="" width={21} height={21} />
        ) : (
          <Sprout size={21} strokeWidth={2.1} />
        )}
      </span>
      <span className="brand-name">
        {name === DEFAULT_PLATFORM_NAME ? (
          <>
            CENTOP<span>ACADEMY</span>
          </>
        ) : (
          name
        )}
      </span>
    </>
  );
}
