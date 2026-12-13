import { useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, LoaderCircle, Lock, LogIn, Mail, UserPlus } from "lucide-react";

import { getErrorMessage } from "../api/client";
import type { Credentials } from "../types";
import authHero from "../assets/auth-hero.webp";
import { BrandFeatherIcon } from "./Illustrations";

function AuthFrame({ children, tab }: { children: ReactNode; tab?: "login" | "register" }) {
  return (
    <main className="relative grid min-h-screen overflow-hidden bg-gradient-to-br from-[#f1e9ff] via-[#ebe3ff] to-[#f7f2ff] lg:grid-cols-[1.05fr_1fr]">
      <div className="pointer-events-none absolute -top-40 -left-32 h-[28rem] w-[28rem] rounded-full bg-[#d9c8ff]/50 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 -bottom-40 h-[30rem] w-[30rem] rounded-full bg-[#cbb4ff]/40 blur-3xl" />

      {/* On small screens the artwork sits faded behind the card. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-35 blur-[2px] lg:hidden"
        style={{ backgroundImage: `url(${authHero})` }}
      />

      <section className="relative hidden overflow-hidden lg:block">
        <img
          src={authHero}
          alt="Intelligent E-Diary � Write, Reflect, Grow. Your personal mind companion: Smart Diary, Mood Tracker, Task Planner and AI Insights."
          className="absolute inset-0 h-full w-full object-cover object-[30%_center]"
        />
        {/* Soft edge so the artwork melts into the page behind the card. */}
        <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-r from-transparent to-[#ebe3ff]" />
      </section>

      <section className="relative flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="relative w-full max-w-[34rem] rounded-[2rem] bg-white/90 p-7 shadow-[0_24px_60px_rgb(100_68_175/18%)] backdrop-blur sm:p-10">
          {tab && (
            <nav
              aria-label="Account"
              className="absolute top-5 right-5 flex rounded-full border border-[#e5dbfb] bg-white p-1 text-sm font-semibold"
            >
              <Link
                to="/login"
                aria-current={tab === "login" ? "page" : undefined}
                className={`rounded-full px-5 py-1.5 transition ${tab === "login" ? "bg-[#6538dc] text-white" : "text-[#1a1450] hover:bg-[#f3ecff]"}`}
              >
                Login
              </Link>
              <Link
                to="/register"
                aria-current={tab === "register" ? "page" : undefined}
                className={`rounded-full px-5 py-1.5 transition ${tab === "register" ? "bg-[#6538dc] text-white" : "text-[#1a1450] hover:bg-[#f3ecff]"}`}
              >
                Sign Up
              </Link>
            </nav>
          )}
          {children}
        </div>
      </section>
    </main>
  );
}

function AuthHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="mt-10 mb-7 text-center">
      <div className="mx-auto mb-3 grid h-20 w-20 place-items-center rounded-full bg-gradient-to-b from-[#efe6ff] to-[#d9c8ff]">
        <BrandFeatherIcon className="h-11 w-11" />
      </div>
      <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#1a1450]">
        {title}
      </h1>
      <p className="mt-2 text-base text-[#3a2a80]">{description}</p>
    </div>
  );
}

function IconField({
  icon: Icon,
  label,
  trailing,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  icon: typeof Mail;
  label: string;
  trailing?: ReactNode;
}) {
  return (
    <div className="relative">
      <Icon
        className="pointer-events-none absolute top-1/2 left-5 h-5 w-5 -translate-y-1/2 text-[#6a4bc4]"
        aria-hidden="true"
      />
      <input
        {...props}
        aria-label={label}
        placeholder={label}
        className="min-h-14 w-full rounded-full border border-[#d9ccf7] bg-white pr-14 pl-14 text-base text-[#1a1450] outline-none transition placeholder:text-[#706894] focus:border-[#6538dc] focus:ring-4 focus:ring-[#6538dc]/15"
      />
      {trailing && <div className="absolute top-1/2 right-4 -translate-y-1/2">{trailing}</div>}
    </div>
  );
}

function PasswordField({
  label,
  autoComplete,
  value,
  onChange,
  name,
}: {
  label: string;
  autoComplete: string;
  value: string;
  onChange: (value: string) => void;
  name: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <IconField
      icon={Lock}
      label={label}
      name={name}
      type={visible ? "text" : "password"}
      autoComplete={autoComplete}
      minLength={8}
      maxLength={72}
      required
      value={value}
      onChange={(event) => onChange(event.target.value)}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="grid h-9 w-9 place-items-center rounded-full text-[#6a4bc4] transition hover:bg-[#f3ecff]"
        >
          {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      }
    />
  );
}

function SubmitButton({
  submitting,
  icon: Icon,
  children,
}: {
  submitting: boolean;
  icon: typeof LogIn;
  children: ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={submitting}
      className="flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-gradient-to-r from-[#6538dc] to-[#8a5cf6] text-lg font-semibold text-white shadow-[0_10px_24px_rgb(101_56_220/30%)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {submitting ? (
        <LoaderCircle className="h-5 w-5 animate-spin" aria-label="Please wait" />
      ) : (
        <>
          <Icon className="h-5 w-5" aria-hidden="true" />
          {children}
        </>
      )}
    </button>
  );
}

function Message({ kind, children }: { kind: "error" | "success" | "info"; children: ReactNode }) {
  const styles = {
    error: "bg-red-50 text-red-800",
    success: "bg-[#ede6ff] text-[#4522b4]",
    info: "bg-[#f3ecff] text-[#3a2a80]",
  };
  return (
    <p
      role={kind === "error" ? "alert" : "status"}
      className={`rounded-2xl px-4 py-3 text-sm ${styles[kind]}`}
    >
      {children}
    </p>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h6.2a5.3 5.3 0 0 1-2.3 3.5v2.9h3.7c2.2-2 3.4-5 3.4-8.4Z"
      />
      <path
        fill="#34A853"
        d="M12 23.5c3.1 0 5.7-1 7.6-2.8l-3.7-2.9c-1 .7-2.3 1.1-3.9 1.1-3 0-5.5-2-6.4-4.7H1.8v3A11.5 11.5 0 0 0 12 23.5Z"
      />
      <path fill="#FBBC05" d="M5.6 14.2a6.9 6.9 0 0 1 0-4.4v-3H1.8a11.5 11.5 0 0 0 0 10.4l3.8-3Z" />
      <path
        fill="#EA4335"
        d="M12 5.4c1.7 0 3.2.6 4.4 1.7l3.3-3.3A11.5 11.5 0 0 0 1.8 6.8l3.8 3C6.5 7.4 9 5.4 12 5.4Z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="currentColor"
        d="M16.4 12.6c0-2.4 2-3.5 2-3.6-1.1-1.600-2.800-1.800-3.400-1.800-1.400-.1-2.800.9-3.500.9s-1.800-.8-3-.8c-1.500 0-3 .9-3.800 2.300-1.600 2.800-.4 7 1.200 9.300.8 1.100 1.700 2.400 2.900 2.300 1.200 0 1.600-.7 3-.7s1.800.7 3 .7c1.300 0 2.100-1.100 2.800-2.200.9-1.300 1.300-2.500 1.300-2.600 0 0-2.500-1-2.500-3.800ZM14.100 5.600c.6-.8 1.100-1.900.9-3-.9 0-2.100.6-2.800 1.400-.6.700-1.100 1.800-1 2.900 1.100.1 2.200-.5 2.900-1.300Z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 .5a11.500 11.500 0 0 0-3.600 22.400c.6.100.8-.3.8-.6v-2c-3.200.7-3.900-1.500-3.900-1.500-.5-1.300-1.300-1.700-1.300-1.700-1-.7.100-.7.100-.7 1.200.1 1.800 1.200 1.800 1.200 1 1.800 2.700 1.300 3.300 1 .1-.7.400-1.300.7-1.600-2.600-.3-5.300-1.300-5.300-5.700 0-1.300.5-2.300 1.200-3.100-.1-.3-.5-1.500.1-3.100 0 0 1-.3 3.200 1.200a11 11 0 0 1 5.800 0c2.200-1.500 3.200-1.200 3.200-1.200.6 1.600.2 2.800.1 3.100.8.800 1.200 1.800 1.200 3.100 0 4.400-2.700 5.400-5.300 5.700.4.400.8 1.100.8 2.200v3.200c0 .3.2.7.8.600A11.500 11.500 0 0 0 12 .5Z"
      />
    </svg>
  );
}

function SocialButtons() {
  const [notice, setNotice] = useState("");
  const providers = [
    { name: "Google", icon: <GoogleIcon /> },
    { name: "Apple", icon: <AppleIcon /> },
    { name: "GitHub", icon: <GitHubIcon /> },
  ];
  return (
    <div>
      <div className="my-6 flex items-center gap-4 text-sm text-[#3a2a80]">
        <span className="h-px flex-1 bg-[#d9ccf7]" />
        or continue with
        <span className="h-px flex-1 bg-[#d9ccf7]" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        {providers.map((provider) => (
          <button
            key={provider.name}
            type="button"
            onClick={() =>
              setNotice(`${provider.name} sign-in isn’t set up yet. Please use your email for now.`)
            }
            className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#e5dbfb] bg-[#f8f5ff] text-sm font-medium text-[#1a1450] transition hover:bg-[#efe6ff]"
          >
            {provider.icon}
            <span className="hidden sm:inline">{provider.name}</span>
            <span className="sr-only sm:hidden">{provider.name}</span>
          </button>
        ))}
      </div>
      {notice && (
        <div className="mt-4">
          <Message kind="info">{notice}</Message>
        </div>
      )}
    </div>
  );
}

function SwitchPrompt({ children }: { children: ReactNode }) {
  return <p className="mt-7 text-center text-[#1a1450]">{children}</p>;
}

const linkStyle = "font-semibold text-[#6538dc] underline-offset-4 hover:underline";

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
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      await onSubmit({ email: email.trim(), password, remember_me: remember });
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  }

  return (
    <AuthFrame tab="login">
      <AuthHeading title="Welcome Back!" description="Sign in to continue your journey" />
      {notice && (
        <div className="mb-5">
          <Message kind="success">{notice}</Message>
        </div>
      )}
      <form className="space-y-4" onSubmit={submit}>
        <IconField
          icon={Mail}
          label="Email Address"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
        />
        <div className="flex items-center justify-between text-[#1a1450]">
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="h-5 w-5 rounded-md border-[#6538dc] accent-[#6538dc]"
            />
            Remember Me
          </label>
          <Link to="/forgot-password" className={linkStyle}>
            Forgot Password?
          </Link>
        </div>
        {error && <Message kind="error">{error}</Message>}
        <SubmitButton submitting={submitting} icon={LogIn}>
          Login
        </SubmitButton>
      </form>
      <SocialButtons />
      <SwitchPrompt>
        Don’t have an account?{" "}
        <Link to="/register" className={linkStyle}>
          Sign Up
        </Link>
      </SwitchPrompt>
    </AuthFrame>
  );
}

export function RegisterForm({
  onSubmit,
  submitting = false,
}: {
  onSubmit: (credentials: Credentials) => Promise<void>;
  submitting?: boolean;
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
    <AuthFrame tab="register">
      <AuthHeading title="Create Account" description="Start your journaling journey today" />
      <form className="space-y-4" onSubmit={submit}>
        <IconField
          icon={Mail}
          label="Email Address"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
        />
        <PasswordField
          label="Confirm Password"
          name="confirm-password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={setConfirmPassword}
        />
        <p className="px-2 text-sm text-[#706894]">Use at least 8 characters.</p>
        {error && <Message kind="error">{error}</Message>}
        <SubmitButton submitting={submitting} icon={UserPlus}>
          Create Account
        </SubmitButton>
      </form>
      <SocialButtons />
      <SwitchPrompt>
        Already have an account?{" "}
        <Link to="/login" className={linkStyle}>
          Login
        </Link>
      </SwitchPrompt>
    </AuthFrame>
  );
}

export function ForgotPasswordForm({
  onSubmit,
  submitting = false,
}: {
  onSubmit: (email: string) => Promise<string>;
  submitting?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      setSent(await onSubmit(email.trim()));
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  }

  return (
    <AuthFrame>
      <AuthHeading
        title="Forgot Password?"
        description="Enter your email and we’ll send a reset link"
      />
      <form className="space-y-4" onSubmit={submit}>
        <IconField
          icon={Mail}
          label="Email Address"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        {sent && <Message kind="success">{sent}</Message>}
        {error && <Message kind="error">{error}</Message>}
        <SubmitButton submitting={submitting} icon={Mail}>
          Send Reset Link
        </SubmitButton>
      </form>
      <SwitchPrompt>
        <Link to="/login" className={linkStyle}>
          Back to Login
        </Link>
      </SwitchPrompt>
    </AuthFrame>
  );
}

export function ResetPasswordForm({
  onSubmit,
  submitting = false,
  hasToken,
}: {
  onSubmit: (password: string) => Promise<void>;
  submitting?: boolean;
  hasToken: boolean;
}) {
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
      await onSubmit(password);
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  }

  return (
    <AuthFrame>
      <AuthHeading title="Reset Password" description="Choose a new password for your account" />
      {hasToken ? (
        <form className="space-y-4" onSubmit={submit}>
          <PasswordField
            label="New Password"
            name="password"
            autoComplete="new-password"
            value={password}
            onChange={setPassword}
          />
          <PasswordField
            label="Confirm Password"
            name="confirm-password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={setConfirmPassword}
          />
          {error && <Message kind="error">{error}</Message>}
          <SubmitButton submitting={submitting} icon={Lock}>
            Update Password
          </SubmitButton>
        </form>
      ) : (
        <Message kind="error">This reset link is missing or incomplete. Request a new one.</Message>
      )}
      <SwitchPrompt>
        <Link to="/forgot-password" className={linkStyle}>
          Request a new link
        </Link>
      </SwitchPrompt>
    </AuthFrame>
  );
}
