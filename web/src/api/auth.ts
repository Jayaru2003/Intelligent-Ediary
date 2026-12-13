import { api } from "./client";
import type { AuthToken, Credentials, User } from "../types";

export async function login(credentials: Credentials): Promise<AuthToken> {
  const response = await api.post<AuthToken>("/auth/login", credentials);
  return response.data;
}

export async function register(credentials: Credentials): Promise<User> {
  const response = await api.post<User>("/auth/register", credentials);
  return response.data;
}

export async function forgotPassword(email: string): Promise<string> {
  const response = await api.post<{ message: string }>("/auth/forgot-password", { email });
  return response.data.message;
}

export async function resetPassword(token: string, password: string): Promise<string> {
  const response = await api.post<{ message: string }>("/auth/reset-password", { token, password });
  return response.data.message;
}
