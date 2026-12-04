import { describe, expect, it } from "vitest";
import {
  validatePasswordChange,
  validateProfile,
} from "./accountValidation";

describe("validateProfile", () => {
  it("accepts a trimmed name within the allowed length", () => {
    expect(validateProfile({ fullName: "  Alex Doe  " })).toEqual({});
  });

  it("rejects names outside the allowed length", () => {
    expect(validateProfile({ fullName: "A" })).toHaveProperty("fullName");
    expect(
      validateProfile({ fullName: "A".repeat(101) })
    ).toHaveProperty("fullName");
  });
});

describe("validatePasswordChange", () => {
  const validForm = {
    currentPassword: "OldPassword1",
    newPassword: "NewPassword2",
    confirmPassword: "NewPassword2",
  };

  it("accepts a valid password change", () => {
    expect(validatePasswordChange(validForm)).toEqual({});
  });

  it("rejects missing current password, weak passwords, and mismatches", () => {
    const errors = validatePasswordChange({
      currentPassword: "",
      newPassword: "weak",
      confirmPassword: "different",
    });

    expect(errors).toHaveProperty("currentPassword");
    expect(errors).toHaveProperty("newPassword");
    expect(errors).toHaveProperty("confirmPassword");
  });

  it("rejects a new password identical to the current password", () => {
    const errors = validatePasswordChange({
      ...validForm,
      newPassword: validForm.currentPassword,
      confirmPassword: validForm.currentPassword,
    });

    expect(errors.newPassword).toMatch(/different/i);
  });
});
