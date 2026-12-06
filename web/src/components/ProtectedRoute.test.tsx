import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { ProtectedRoute } from "./ProtectedRoute";
import { AuthProvider } from "../hooks/useAuth";

describe("ProtectedRoute", () => {
  it("redirects a signed-out visitor to login", async () => {
    localStorage.clear();
    const queryClient = new QueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/private"]}>
          <AuthProvider>
            <Routes>
              <Route element={<ProtectedRoute />}>
                <Route path="/private" element={<p>Private diary</p>} />
              </Route>
              <Route path="/login" element={<h1>Sign in to continue</h1>} />
            </Routes>
          </AuthProvider>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByRole("heading", { name: "Sign in to continue" })).toBeInTheDocument();
    expect(screen.queryByText("Private diary")).not.toBeInTheDocument();
  });
});
