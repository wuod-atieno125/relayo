/** @vitest-environment jsdom */

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ConfirmDeleteDialog from "./ConfirmDeleteDialog";

describe("ConfirmDeleteDialog", () => {
  it("requires typing DELETE before allowing account deletion", () => {
    render(
      <ConfirmDeleteDialog
        open
        deleting={false}
        error=""
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />
    );

    const deleteButton = screen.getByRole("button", {
      name: "Permanently delete",
    });
    expect(deleteButton.disabled).toBe(true);

    fireEvent.change(screen.getByLabelText(/type DELETE/i), {
      target: { value: "DELETE" },
    });
    expect(deleteButton.disabled).toBe(false);
  });
});
