import { useState } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";

import { forgotPassword, register, resetPassword } from "../api/auth";
import {
  ForgotPasswordForm,
  LoginForm,
  RegisterForm,
  ResetPasswordForm,
} from "../components/AuthForms";
import { useAuth } from "../hooks/useAuth";
import type { Credentials } from "../types";

interface LoginLocationState {
  from?: { pathname?: string };
  notice?: string;
}

export function LoginPage() {
  const { signIn, isAuthenticated } = useAuth();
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

  if (isAuthenticated) return <Navigate to={state?.from?.pathname ?? "/"} replace />;
  return <LoginForm onSubmit={handleLogin} submitting={submitting} notice={state?.notice} />;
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

  return <RegisterForm onSubmit={handleRegister} submitting={submitting} />;
}

export function ForgotPasswordPage() {
  const [submitting, setSubmitting] = useState(false);

  async function handleForgot(email: string) {
    setSubmitting(true);
    try {
      return await forgotPassword(email);
    } finally {
      setSubmitting(false);
    }
  }

  return <ForgotPasswordForm onSubmit={handleForgot} submitting={submitting} />;
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const [submitting, setSubmitting] = useState(false);

  async function handleReset(password: string) {
    setSubmitting(true);
    try {
      await resetPassword(token, password);
      navigate("/login", {
        replace: true,
        state: { notice: "Password updated. Sign in with your new password." },
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ResetPasswordForm onSubmit={handleReset} submitting={submitting} hasToken={Boolean(token)} />
  );
}
