import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { EntryForm } from "./EntryForm";

describe("EntryForm", () => {
  beforeEach(() => {
    vi.stubGlobal("crypto", { randomUUID: () => "e514f37e-c4d9-4c8b-82e8-84c0f4a41319" });
  });

  it("creates a client ID and sends rich entry fields including mood, tags, and privacy", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<EntryForm onSave={onSave} onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText("Title"), "A Productive and Happy Day");

    const editor = screen.getByRole("textbox", { name: "Your Entry" });
    fireEvent.input(editor, { target: { textContent: "I took a long walk." } });

    await user.click(screen.getByRole("button", { name: /Happy/i }));
    await user.click(screen.getByRole("button", { name: /Add Tag/i }));
    await user.type(screen.getByLabelText("New tag name"), "productivity{enter}");
    await user.click(screen.getByRole("switch", { name: "Toggle entry privacy" }));

    await user.click(screen.getByRole("button", { name: /Save Entry/i }));

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          id: "e514f37e-c4d9-4c8b-82e8-84c0f4a41319",
          title: "A Productive and Happy Day",
          content: "I took a long walk.",
          mood: "Happy",
          tags: ["productivity"],
          is_private: false,
          is_draft: false,
        }),
      ),
    );
  });

  it("supports saving a draft when title is entered", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<EntryForm onSave={onSave} onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText("Title"), "Evening Reflection");
    await user.click(screen.getByRole("button", { name: /Save Draft/i }));

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          id: "e514f37e-c4d9-4c8b-82e8-84c0f4a41319",
          title: "Evening Reflection",
          is_draft: true,
        }),
      ),
    );
  });

  it("requires entry content for publishing", async () => {
    const onSave = vi.fn();
    render(<EntryForm onSave={onSave} onCancel={vi.fn()} />);
    fireEvent.submit(screen.getByLabelText("Title").closest("form")!);
    expect(await screen.findByRole("alert")).toHaveTextContent("Add a few words");
    expect(onSave).not.toHaveBeenCalled();
  });
});
