import { describe, expect, it } from "vitest";

describe("web test setup", () => {
  it("runs in the browser test environment", () => {
    expect(document.createElement("main")).toBeInstanceOf(HTMLElement);
  });
});
