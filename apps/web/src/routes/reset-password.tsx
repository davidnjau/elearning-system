import { Button, Label } from "@centop/ui";
import { createFileRoute, Link } from "@tanstack/react-router";
import { KeyRound } from "lucide-react";
import { useId, useState, type SubmitEvent } from "react";
import { z } from "zod";

import { AppPageFrame } from "../components/app-page-frame.js";
import { PasswordInput } from "../features/auth/components/password-input.js";
import {
  PasswordMatchHint,
  PasswordStrengthMeter,
} from "../features/auth/components/password-strength-meter.js";
import { useResetPassword } from "../features/auth/hooks/use-reset-password.js";
import { scorePasswordStrength } from "../features/auth/lib/password-strength.js";

const searchSchema = z.object({
  token: z.string().optional(),
});

export const Route = createFileRoute("/reset-password")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [{ title: "Set a new password · CENTOP ACADEMY" }],
  }),
  component: ResetPasswordPage,
});

const MIN_STRENGTH_SCORE = 2;

function ResetPasswordPage() {
  const { token } = Route.useSearch();
  const resetPassword = useResetPassword();
  const passwordId = useId();
  const confirmPasswordId = useId();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const strength = scorePasswordStrength(password);
  const passwordsMatch = password.length > 0 && password === confirmPassword;
  const canSubmit = Boolean(token) && strength.score >= MIN_STRENGTH_SCORE && passwordsMatch;

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    resetPassword.mutate({ token, newPassword: password });
  }

  return (
    <AppPageFrame>
      <section className="academy-feature wrap auth-page">
        <div className="auth-card">
          <span className="auth-card-icon">
            <KeyRound size={19} />
          </span>
          <h1>Choose a new password.</h1>
          {!token ? (
            <>
              <p>
                This link is missing its reset token. Request a new one from the forgot-password
                page.
              </p>
              <p className="auth-card-footer">
                <Link to="/forgot-password">Request a new link</Link>
              </p>
            </>
          ) : resetPassword.isSuccess ? (
            <>
              <p>Your password has been updated.</p>
              <p className="auth-card-footer">
                <Link to="/sign-in">Sign in</Link>
              </p>
            </>
          ) : (
            <>
              <p>Pick something you haven&apos;t used before.</p>
              {resetPassword.isError && (
                <div className="auth-card-error" role="alert">
                  {resetPassword.error.message}
                </div>
              )}
              <form className="auth-form" onSubmit={handleSubmit}>
                <Label htmlFor={passwordId}>New password</Label>
                <PasswordInput
                  id={passwordId}
                  name="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={setPassword}
                  autoComplete="new-password"
                />
                <PasswordStrengthMeter password={password} />
                <Label htmlFor={confirmPasswordId}>Confirm new password</Label>
                <PasswordInput
                  id={confirmPasswordId}
                  name="confirmPassword"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  autoComplete="new-password"
                />
                <PasswordMatchHint password={password} confirmPassword={confirmPassword} />
                <Button type="submit" disabled={resetPassword.isPending || !canSubmit}>
                  {resetPassword.isPending ? "Saving…" : "Set new password"}
                </Button>
              </form>
            </>
          )}
        </div>
      </section>
    </AppPageFrame>
  );
}
