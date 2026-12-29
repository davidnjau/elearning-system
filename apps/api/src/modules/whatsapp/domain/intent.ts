export type WhatsAppIntent =
  | { kind: "browse" }
  | { kind: "progress" }
  | { kind: "enrol"; courseRef: string }
  | { kind: "learn" }
  | { kind: "menu" }
  | { kind: "optout" }
  | { kind: "optin" }
  | { kind: "none" };

const BROWSE = /\b(courses?|catalogue|catalog|browse|what('?s| is) available|classes?)\b/i;
const PROGRESS = /\b(progress|my course|how (am|are) i doing|status)\b/i;
const LEARN = /\b(learn|continue learning|resume|study)\b/i;
const MENU = /\b(menu|help|back)\b/i;
const OPTOUT = /^\s*stop\s*$/i;
const OPTIN = /^\s*start\s*$/i;

// "enrol 2" / "enrol #2" / "enroll climate-smart-farming" / bare "2" (a
// number alone is only treated as "enrol" when a browse list was just
// shown — see WhatsAppSession.context, resolved by the caller, not here).
const ENROL_VERB = /\b(enrol|enroll|join|sign me up|register)\b\s*#?\s*([a-z0-9-]+)?/i;
const HASH_NUM = /#\s*(\d{1,3})\b/;
const BARE_NUM = /^\s*(\d{1,3})\s*$/;

/// Pure regex classifier — no AI required, mirrors the reference bot's
/// detectShopIntent. The caller resolves a bare number / "enrol N" against
/// whatever course list was last shown in WhatsAppSession.context; this
/// function only identifies *intent*, not which course a number refers to.
export function detectIntent(text: string): WhatsAppIntent {
  const t = text.trim();
  if (!t) return { kind: "none" };

  if (OPTOUT.test(t)) return { kind: "optout" };
  if (OPTIN.test(t)) return { kind: "optin" };
  if (MENU.test(t)) return { kind: "menu" };
  if (LEARN.test(t)) return { kind: "learn" };

  const verb = ENROL_VERB.exec(t);
  if (verb) return { kind: "enrol", courseRef: verb[2] ?? "" };

  const hash = HASH_NUM.exec(t);
  if (hash?.[1]) return { kind: "enrol", courseRef: hash[1] };

  const bare = BARE_NUM.exec(t);
  if (bare?.[1]) return { kind: "enrol", courseRef: bare[1] };

  if (PROGRESS.test(t)) return { kind: "progress" };
  if (BROWSE.test(t)) return { kind: "browse" };

  return { kind: "none" };
}
