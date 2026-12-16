import { describe, expect, it } from "vitest";

import { render, screen } from "@/utils/test-utils";

import { PlaceholderScreen } from "./placeholder-screen";

describe("PlaceholderScreen", () => {
  it("shows its message", async () => {
    await render(<PlaceholderScreen message="Your games will appear here." />);

    expect(screen.getByText("Your games will appear here.")).toBeOnTheScreen();
  });
});
