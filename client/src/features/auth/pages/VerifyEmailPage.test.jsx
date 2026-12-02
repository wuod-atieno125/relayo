/** @vitest-environment jsdom */

import {
  fireEvent,
  cleanup,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { authApi } from "../api/authApi";
import VerifyEmailPage from "./VerifyEmailPage";

vi.mock("../api/authApi", () => ({
  authApi: {
    verifyEmailOTP: vi.fn(),
    resendEmailOTP: vi.fn(),
  },
}));

vi.mock("../components/AuthLayout", () => ({
  default: ({ children }) => children,
}));

describe("VerifyEmailPage", () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
    authApi.verifyEmailOTP.mockResolvedValue({});
  });

  it("verifies a pasted six-digit code automatically", async () => {
    const email = "user@example.com";

    render(
      <MemoryRouter
        initialEntries={[
          { pathname: "/verify-email", state: { email } },
        ]}
      >
        <Routes>
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/login" element={<p>Login page</p>} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.paste(screen.getByLabelText("Verification digit 1"), {
      clipboardData: { getData: () => "123456" },
    });

    await waitFor(() => {
      expect(authApi.verifyEmailOTP).toHaveBeenCalledWith(email, "123456");
      expect(screen.getByText("Login page")).toBeTruthy();
    });
  });

  it("verifies automatically after the sixth digit is typed", async () => {
    const user = userEvent.setup();
    const email = "user@example.com";

    render(
      <MemoryRouter
        initialEntries={[
          { pathname: "/verify-email", state: { email } },
        ]}
      >
        <Routes>
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/login" element={<p>Login page</p>} />
        </Routes>
      </MemoryRouter>
    );

    for (let index = 0; index < 6; index += 1) {
      await user.type(
        screen.getByLabelText(`Verification digit ${index + 1}`),
        String(index + 1)
      );
    }

    await waitFor(() => {
      expect(authApi.verifyEmailOTP).toHaveBeenCalledWith(email, "123456");
      expect(screen.getByText("Login page")).toBeTruthy();
    });
  });
});
