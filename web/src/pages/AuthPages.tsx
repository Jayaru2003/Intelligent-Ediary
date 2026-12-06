import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { register } from "../api/auth";
import { LoginForm, RegisterForm } from "../components/AuthForms";
import { useAuth } from "../hooks/useAuth";
import type { Credentials } from "../types";

interface LoginLocationState {
  from?: { pathname?: string };
  notice?: string;
}

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LoginLocationState | null;
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin(credentials: Credentials) {
    setSubmitting(true);
    try {
      await signIn(credentials);
      navigate(state?.from?.pathname ?? "/", { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <LoginForm onSubmit={handleLogin} submitting={submitting} notice={state?.notice} />
      <p className="mt-6 text-center text-sm text-muted">
        New here?{" "}
        <Link
          className="font-semibold text-forest underline-offset-4 hover:underline"
          to="/register"
        >
          Create an account
        </Link>
      </p>
    </>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  async function handleRegister(credentials: Credentials) {
    setSubmitting(true);
    try {
      await register(credentials);
      navigate("/login", {
        replace: true,
        state: { notice: "Your account is ready. Sign in to get started." },
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <RegisterForm onSubmit={handleRegister} submitting={submitting} />
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link className="font-semibold text-forest underline-offset-4 hover:underline" to="/login">
          Sign in
        </Link>
      </p>
    </>
  );
}
