export type PasswordStrengthLabel = "Weak" | "Fair" | "Good" | "Strong";

export interface PasswordStrength {
  /** 0–4, used to size the meter bar. */
  score: number;
  label: PasswordStrengthLabel;
}

const LABELS: Record<number, PasswordStrengthLabel> = {
  0: "Weak",
  1: "Weak",
  2: "Fair",
  3: "Good",
  4: "Strong",
};

export function scorePasswordStrength(password: string): PasswordStrength {
  if (!password) return { score: 0, label: "Weak" };

  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  const clamped = Math.min(score, 4);
  return { score: clamped, label: LABELS[clamped] ?? "Weak" };
}
