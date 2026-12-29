import type { ReactNode } from "react";

/// Splits `text` around the first occurrence of `highlight` and wraps it in
/// <em> — admin-edited headline + highlight word pairs render the same way
/// the hardcoded copy used to (one emphasized word/phrase mid-sentence).
export function highlightText(text: string, highlight: string): ReactNode {
  const index = text.indexOf(highlight);
  if (index === -1) return text;
  return (
    <>
      {text.slice(0, index)}
      <em>{highlight}</em>
      {text.slice(index + highlight.length)}
    </>
  );
}
