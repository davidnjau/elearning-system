import { Button, Input, Label } from "@centop/ui";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LockKeyhole } from "lucide-react";
import { useId, type SubmitEvent } from "react";
import { z } from "zod";

import { AppPageFrame } from "../components/app-page-frame.js";
import { PasswordInput } from "../features/auth/components/password-input.js";
import { useLogin } from "../features/auth/hooks/use-login.js";
import { stringField } from "../lib/form-data.js";

const searchSchema = z.object({
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/sign-in")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Sign in · CENTOP ACADEMY" },
      { name: "description", content: "Sign in to your CENTOP ACADEMY account." },
    ],
  }),
  component: SignInPage,
});

function SignInPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const login = useLogin();
  const emailId = useId();
  const passwordId = useId();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = stringField(data, "email");
    const password = stringField(data, "password");

    login.mutate(
      { email, password },
      {
        onSuccess: (user) => {
          const fallback = user.roles.includes("ADMIN") ? "/admin" : "/dashboard";
          void navigate({ href: search.redirect ?? fallback });
        },
      },
    );
  }

  return (
    <AppPageFrame>
      <section className="academy-feature wrap auth-page">
        <div className="auth-card">
          <span className="auth-card-icon">
            <LockKeyhole size={19} />
          </span>
          <h1>Welcome back.</h1>
          <p>Sign in to continue learning or managing your courses.</p>
          {login.isError && (
            <div className="auth-card-error" role="alert">
              {login.error.message || "Invalid email or password"}
            </div>
          )}
          <form className="auth-form" onSubmit={handleSubmit}>
            <Label htmlFor={emailId}>Email</Label>
            <Input id={emailId} name="email" type="email" required placeholder="you@example.com" />
            <div className="auth-form-label-row">
              <Label htmlFor={passwordId}>Password</Label>
              <Link to="/forgot-password" className="auth-form-inline-link">
                Forgot password?
              </Link>
            </div>
            <PasswordInput
              id={passwordId}
              name="password"
              required
              minLength={1}
              autoComplete="current-password"
            />
            <Button type="submit" disabled={login.isPending}>
              {login.isPending ? "Signing in…" : "Sign in"}
            </Button>
          </form>
          <p className="auth-card-footer">
            New here? <Link to="/sign-up">Create an account</Link>
          </p>
          <p className="auth-card-footer">
            Want to teach or partner with us? <Link to="/partner-with-us">Partner with us</Link>
          </p>
        </div>
      </section>
    </AppPageFrame>
  );
}
