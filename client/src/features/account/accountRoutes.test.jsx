/** @vitest-environment jsdom */

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { accountApi } from "./api/accountApi";
import AccountLayout from "./components/AccountLayout";
import ProtectedAccountRoute from "./components/ProtectedAccountRoute";
import ProfilePage from "./pages/ProfilePage";

vi.mock("./api/accountApi", () => ({
  accountApi: {
    getProfile: vi.fn(),
    updateProfile: vi.fn(),
    changePassword: vi.fn(),
    deleteAccount: vi.fn(),
  },
}));

describe("protected account routes", () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderAccountRoutes = () =>
    render(
      <MemoryRouter initialEntries={["/account"]}>
        <Routes>
          <Route element={<ProtectedAccountRoute />}>
            <Route path="/account" element={<AccountLayout />}>
              <Route index element={<ProfilePage />} />
            </Route>
          </Route>
          <Route path="/login" element={<p>Sign-in page</p>} />
        </Routes>
      </MemoryRouter>
    );

  it("redirects unauthenticated users to login", async () => {
    const unauthorized = Object.assign(new Error("Unauthorized"), {
      status: 401,
    });
    accountApi.getProfile.mockRejectedValue(unauthorized);

    renderAccountRoutes();

    expect(await screen.findByText("Sign-in page")).toBeTruthy();
  });

  it("renders the signed-in user's account details", async () => {
    accountApi.getProfile.mockResolvedValue({
      id: "user-1",
      fullName: "Alex Doe",
      email: "alex@example.com",
    });

    renderAccountRoutes();

    await waitFor(() => {
      expect(screen.getByText("Alex Doe")).toBeTruthy();
      expect(screen.getByText("alex@example.com")).toBeTruthy();
    });
    expect(
      screen.getAllByRole("link", { name: "Edit profile" })
    ).toHaveLength(2);
    expect(
      screen.getByRole("link", { name: "Password & security" })
    ).toBeTruthy();
  });
});
