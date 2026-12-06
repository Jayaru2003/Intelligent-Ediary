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
