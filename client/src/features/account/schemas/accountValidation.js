const MAX_PASSWORD_BYTES = 72;

export function validateProfile(form) {
  const errors = {};
  const fullName =
    typeof form.fullName === "string" ? form.fullName.trim() : "";

  if (fullName.length < 2 || fullName.length > 100) {
    errors.fullName = "Name must contain 2 to 100 characters.";
  }

  return errors;
}

export function validatePasswordChange(form) {
  const errors = {};
  const { currentPassword, newPassword, confirmPassword } = form;

  if (typeof currentPassword !== "string" || !currentPassword) {
    errors.currentPassword = "Enter your current password.";
  }

  if (typeof newPassword !== "string" || newPassword.length < 8) {
    errors.newPassword = "Use at least 8 characters.";
  } else   if (new TextEncoder().encode(newPassword).length > MAX_PASSWORD_BYTES) {
    errors.newPassword = "Password must not exceed 72 bytes.";
  } else if (
    !/[A-Z]/.test(newPassword) ||
    !/[a-z]/.test(newPassword) ||
    !/[0-9]/.test(newPassword)
  ) {
    errors.newPassword =
      "Include uppercase and lowercase letters and at least one number.";
  } else if (newPassword === currentPassword) {
    errors.newPassword = "Choose a password different from your current one.";
  }

  if (typeof confirmPassword !== "string" || !confirmPassword) {
    errors.confirmPassword = "Confirm your new password.";
  } else if (newPassword !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}
