import { createContext, useContext, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { login as loginRequest } from "../api/auth";
import { TOKEN_KEY, USER_EMAIL_KEY } from "../api/client";
import type { Credentials } from "../types";

interface AuthContextValue {
  isAuthenticated: boolean;
  email: string | null;
  signIn: (credentials: Credentials) => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [email, setEmail] = useState(() => localStorage.getItem(USER_EMAIL_KEY));

  async function signIn(credentials: Credentials) {
    const result = await loginRequest(credentials);
    localStorage.setItem(TOKEN_KEY, result.access_token);
    localStorage.setItem(USER_EMAIL_KEY, result.user.email);
    setToken(result.access_token);
    setEmail(result.user.email);
  }

  function signOut() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_EMAIL_KEY);
    setToken(null);
    setEmail(null);
    queryClient.clear();
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated: Boolean(token), email, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
