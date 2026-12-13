import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { LoginForm } from "./AuthForms";

describe("LoginForm", () => {
  it("submits the entered email and password", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <MemoryRouter>
        <LoginForm onSubmit={onSubmit} />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText("Email Address"), "reader@example.com");
    await user.type(screen.getByLabelText("Password"), "correct-horse-1");
    await user.click(screen.getByRole("button", { name: /^login$/i }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        email: "reader@example.com",
        password: "correct-horse-1",
        remember_me: false,
      }),
    );
  });

  it("shows an API error after a rejected login", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <LoginForm onSubmit={() => Promise.reject(new Error("No account"))} />
      </MemoryRouter>,
    );
    await user.type(screen.getByLabelText("Email Address"), "reader@example.com");
    await user.type(screen.getByLabelText("Password"), "correct-horse-1");
    await user.click(screen.getByRole("button", { name: /^login$/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong");
  });
});

describe("LoginForm extras", () => {
  it("toggles password visibility and sends remember me", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <MemoryRouter>
        <LoginForm onSubmit={onSubmit} />
      </MemoryRouter>,
    );
    const password = screen.getByLabelText("Password");
    expect(password).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(password).toHaveAttribute("type", "text");

    await user.type(screen.getByLabelText("Email Address"), "a@b.co");
    await user.type(password, "correct-horse-1");
    await user.click(screen.getByLabelText("Remember Me"));
    await user.click(screen.getByRole("button", { name: /^login$/i }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        email: "a@b.co",
        password: "correct-horse-1",
        remember_me: true,
      }),
    );
  });
});
