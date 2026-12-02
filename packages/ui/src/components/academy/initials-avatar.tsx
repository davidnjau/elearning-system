const AVATAR_COLORS = ["coral", "leaf", "sky", "gold", "mauve", "teal"] as const;

function colorForName(name: string): (typeof AVATAR_COLORS)[number] {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) | 0;
  const index = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index] ?? "leaf";
}

function initialsForName(name: string): string {
  const words = name.trim().split(/\s+/).slice(0, 2);
  return words.map((word) => word.charAt(0).toUpperCase()).join("");
}

export function InitialsAvatar({
  name,
  baseClassName = "learner-avatar",
  className = "",
}: {
  name: string;
  baseClassName?: string;
  className?: string;
}) {
  return (
    <span
      className={`${baseClassName} avatar-${colorForName(name)} ${className}`}
      aria-hidden="true"
    >
      {initialsForName(name)}
    </span>
  );
}
