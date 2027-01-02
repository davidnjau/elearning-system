import { Button, Input, Label } from "@centop/ui";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Sprout } from "lucide-react";
import { useId, useState, type SubmitEvent } from "react";
import { z } from "zod";

import { AppPageFrame } from "../components/app-page-frame.js";
import { PasswordInput } from "../features/auth/components/password-input.js";
import {
  PasswordMatchHint,
  PasswordStrengthMeter,
} from "../features/auth/components/password-strength-meter.js";
import { useRegister } from "../features/auth/hooks/use-register.js";
import { scorePasswordStrength } from "../features/auth/lib/password-strength.js";
import { stringField } from "../lib/form-data.js";

const searchSchema = z.object({
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/sign-up")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Create an account · CENTOP ACADEMY" },
      { name: "description", content: "Create a learner account at CENTOP ACADEMY." },
    ],
  }),
  component: SignUpPage,
});

const MIN_STRENGTH_SCORE = 2;

function SignUpPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const register = useRegister();
  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const confirmPasswordId = useId();
  const phoneId = useId();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const strength = scorePasswordStrength(password);
  const passwordsMatch = password.length > 0 && password === confirmPassword;
  const canSubmit = strength.score >= MIN_STRENGTH_SCORE && passwordsMatch;

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = stringField(data, "name");
    const email = stringField(data, "email");
    const phone = stringField(data, "phone").trim();

    register.mutate(
      { name, email, password, ...(phone && { phone }) },
      {
        onSuccess: () => {
          void navigate({ href: search.redirect ?? "/dashboard" });
        },
      },
    );
  }

  return (
    <AppPageFrame>
      <section className="academy-feature wrap auth-page">
        <div className="auth-card">
          <span className="auth-card-icon">
            <Sprout size={19} />
          </span>
          <h1>Create your account.</h1>
          <p>Sign up to enroll in courses and track your learning.</p>
          {register.isError && (
            <div className="auth-card-error" role="alert">
              {register.error.message || "Could not create your account"}
            </div>
          )}
          <form className="auth-form" onSubmit={handleSubmit}>
            <Label htmlFor={nameId}>Name</Label>
            <Input id={nameId} name="name" required placeholder="Your name" />
            <Label htmlFor={emailId}>Email</Label>
            <Input id={emailId} name="email" type="email" required placeholder="you@example.com" />
            <Label htmlFor={passwordId}>Password</Label>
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
            <Label htmlFor={confirmPasswordId}>Confirm password</Label>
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
            <Label htmlFor={phoneId}>Phone number (optional)</Label>
            <Input id={phoneId} name="phone" type="tel" placeholder="e.g. 0737107001" />
            <Button type="submit" disabled={register.isPending || !canSubmit}>
              {register.isPending ? "Creating account…" : "Create account"}
            </Button>
          </form>
          <p className="auth-card-footer">
            Already have an account? <Link to="/sign-in">Sign in</Link>
          </p>
          <p className="auth-card-footer">
            Want to teach or partner with us? <Link to="/partner-with-us">Partner with us</Link>
          </p>
        </div>
      </section>
    </AppPageFrame>
  );
}
