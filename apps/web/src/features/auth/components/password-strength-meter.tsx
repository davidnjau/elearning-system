import { scorePasswordStrength } from "../lib/password-strength.js";

export function PasswordStrengthMeter({ password }: { password: string }) {
  if (!password) return null;
  const { score, label } = scorePasswordStrength(password);

  return (
    <div className="password-strength" data-strength={label.toLowerCase()}>
      <div className="password-strength-bar">
        {[0, 1, 2, 3].map((segment) => (
          <span key={segment} className={segment < score ? "filled" : ""} />
        ))}
      </div>
      <span className="password-strength-label">{label}</span>
    </div>
  );
}

export function PasswordMatchHint({
  password,
  confirmPassword,
}: {
  password: string;
  confirmPassword: string;
}) {
  if (!confirmPassword) return null;
  const matches = password === confirmPassword;

  return (
    <p className={matches ? "password-match-ok" : "password-match-error"} role="status">
      {matches ? "Passwords match." : "Passwords do not match."}
    </p>
  );
}
