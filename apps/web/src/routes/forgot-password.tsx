import { Button, Input, Label } from "@centop/ui";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MailQuestion } from "lucide-react";
import { useId, type SubmitEvent } from "react";

import { AppPageFrame } from "../components/app-page-frame.js";
import { useForgotPassword } from "../features/auth/hooks/use-forgot-password.js";
import { stringField } from "../lib/form-data.js";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [{ title: "Forgot password · CENTOP ACADEMY" }],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const forgotPassword = useForgotPassword();
  const emailId = useId();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = stringField(data, "email");
    forgotPassword.mutate({ email });
  }

  return (
    <AppPageFrame>
      <section className="academy-feature wrap auth-page">
        <div className="auth-card">
          <span className="auth-card-icon">
            <MailQuestion size={19} />
          </span>
          <h1>Reset your password.</h1>
          {forgotPassword.isSuccess ? (
            <p>
              If an account exists for that email, we&apos;ve sent a link to reset your password.
            </p>
          ) : (
            <>
              <p>Enter the email on your account and we&apos;ll send you a reset link.</p>
              <form className="auth-form" onSubmit={handleSubmit}>
                <Label htmlFor={emailId}>Email</Label>
                <Input
                  id={emailId}
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                />
                <Button type="submit" disabled={forgotPassword.isPending}>
                  {forgotPassword.isPending ? "Sending…" : "Send reset link"}
                </Button>
              </form>
            </>
          )}
          <p className="auth-card-footer">
            <Link to="/sign-in">Back to sign in</Link>
          </p>
        </div>
      </section>
    </AppPageFrame>
  );
}
