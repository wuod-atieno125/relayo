/** @vitest-environment jsdom */

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import LoginPage from "./LoginPage";

const mocks = vi.hoisted(() => ({
  submitLogin: vi.fn(),
}));

vi.mock("../hooks/useLogin", () => ({
  default: () => ({
    form: { email: "user@example.com", password: "Password123" },
    errors: {},
    loading: false,
    serverError: "",
    handleChange: vi.fn(),
    submitLogin: mocks.submitLogin,
  }),
}));

describe("LoginPage", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("opens profile management after a successful login", async () => {
    mocks.submitLogin.mockResolvedValue(true);
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/account" element={<p>Profile management</p>} />
        </Routes>
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Profile management")).toBeTruthy();
  });
});
