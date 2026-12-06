import { useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";

import { getErrorMessage } from "../api/client";
import type { Credentials } from "../types";
import { Button, FieldError, TextField } from "./Primitives";

function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-screen bg-cream lg:grid-cols-[1fr_0.9fr]">
      <section className="relative hidden overflow-hidden bg-forest p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -top-20 -right-24 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute top-24 -right-4 h-64 w-64 rounded-full border border-white/10" />
        <div className="relative">
          <p className="font-display text-2xl tracking-wide">
            daybook<span className="text-terracotta-light">.</span>
          </p>
        </div>
        <div className="relative max-w-lg pb-10">
          <span className="mb-6 block h-px w-14 bg-terracotta-light" />
          <p className="font-display text-5xl leading-[1.1]">
            A little space to hear yourself think.
          </p>
          <p className="mt-5 max-w-md text-base leading-7 text-white/70">
            Keep your thoughts, plans and small moments in one calm place.
          </p>
        </div>
        <p className="relative text-xs tracking-wide text-white/50">A thoughtful daily practice.</p>
      </section>
      <section className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <p className="mb-10 font-display text-2xl text-forest lg:hidden">
            daybook<span className="text-terracotta">.</span>
          </p>
          {children}
          <p className="mt-12 text-center text-xs text-muted">Your journal is yours. Always.</p>
        </div>
      </section>
    </main>
  );
}

function AuthHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-8">
      <p className="mb-2 text-xs font-bold tracking-[0.16em] text-terracotta uppercase">
        {title === "Welcome back" ? "Your quiet corner" : "Begin with a page"}
      </p>
      <h1 className="font-display text-4xl tracking-tight text-ink">{title}</h1>
      <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
    </div>
  );
}

export function LoginForm({
  onSubmit,
  submitting = false,
  notice,
}: {
  onSubmit: (credentials: Credentials) => Promise<void>;
  submitting?: boolean;
  notice?: string;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      await onSubmit({ email: email.trim(), password });
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  }

  return (
    <AuthFrame>
      <AuthHeading title="Welcome back" description="Sign in to pick up where you left off." />
      {notice && (
        <p role="status" className="mb-5 rounded-xl bg-sage px-4 py-3 text-sm text-forest">
          {notice}
        </p>
      )}
      <form className="space-y-5" onSubmit={submit}>
        <TextField
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          minLength={8}
          maxLength={72}
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {error && <FieldError>{error}</FieldError>}
        <Button type="submit" className="mt-2 w-full" disabled={submitting}>
          {submitting ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <>
              Sign in <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>
    </AuthFrame>
  );
}

export function RegisterForm({
  onSubmit,
  submitting = false,
  notice,
}: {
  onSubmit: (credentials: Credentials) => Promise<void>;
  submitting?: boolean;
  notice?: string;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Those passwords don’t match.");
      return;
    }
    try {
      await onSubmit({ email: email.trim(), password });
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  }

  return (
    <AuthFrame>
      <AuthHeading
        title="Make it yours"
        description="Create an account for your thoughts and plans."
      />
      {notice && (
        <p role="status" className="mb-5 rounded-xl bg-sage px-4 py-3 text-sm text-forest">
          {notice}
        </p>
      )}
      <form className="space-y-5" onSubmit={submit}>
        <TextField
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <TextField
          label="Confirm password"
          name="confirm-password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          required
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
        />
        {error && <FieldError>{error}</FieldError>}
        <Button type="submit" className="mt-2 w-full" disabled={submitting}>
          {submitting ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <>
              Create account <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>
    </AuthFrame>
  );
}
