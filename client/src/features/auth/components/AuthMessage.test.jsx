/** @vitest-environment jsdom */

import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import AuthMessage from "./AuthMessage";

describe("AuthMessage", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("fades and dismisses an error after three seconds", () => {
    vi.useFakeTimers();
    render(<AuthMessage message="Request failed." />);

    const alert = screen.getByRole("alert");
    expect(alert).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(2700);
    });
    expect(alert.classList.contains("is-fading")).toBe(true);

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
