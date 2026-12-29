import { Button, Input, Label } from "@centop/ui";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Sprout } from "lucide-react";
import { useId, type SubmitEvent } from "react";
import { z } from "zod";

import { AppPageFrame } from "../components/app-page-frame.js";
import { useRegister } from "../features/auth/hooks/use-register.js";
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

function SignUpPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const register = useRegister();
  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const phoneId = useId();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = stringField(data, "name");
    const email = stringField(data, "email");
    const password = stringField(data, "password");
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
            <Input id={passwordId} name="password" type="password" required minLength={8} />
            <Label htmlFor={phoneId}>WhatsApp number (optional)</Label>
            <Input id={phoneId} name="phone" type="tel" placeholder="e.g. 0737107001" />
            <Button type="submit" disabled={register.isPending}>
              {register.isPending ? "Creating account…" : "Create account"}
            </Button>
          </form>
          <p className="auth-card-footer">
            Already have an account? <Link to="/sign-in">Sign in</Link>
          </p>
        </div>
      </section>
    </AppPageFrame>
  );
}
