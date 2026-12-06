import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { EntryForm } from "./EntryForm";

describe("EntryForm", () => {
  beforeEach(() => {
    vi.stubGlobal("crypto", { randomUUID: () => "e514f37e-c4d9-4c8b-82e8-84c0f4a41319" });
  });

  it("creates a client ID and sends the entry fields", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<EntryForm onSave={onSave} onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText("Title (optional)"), "A good day");
    await user.type(screen.getByLabelText("What’s on your mind?"), "I took a long walk.");
    await user.click(screen.getByRole("button", { name: "Save entry" }));

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith({
        id: "e514f37e-c4d9-4c8b-82e8-84c0f4a41319",
        title: "A good day",
        content: "I took a long walk.",
      }),
    );
  });

  it("requires entry content", async () => {
    const onSave = vi.fn();
    render(<EntryForm onSave={onSave} onCancel={vi.fn()} />);
    fireEvent.submit(screen.getByLabelText("What’s on your mind?").closest("form")!);
    expect(await screen.findByRole("alert")).toHaveTextContent("Add a few words");
    expect(onSave).not.toHaveBeenCalled();
  });
});
