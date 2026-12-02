const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PASSWORD_BYTES = 72;
const passwordRequirements =
  "Use at least 8 characters, including uppercase, lowercase and a number.";

const sendValidationError = (res, errors, message = "Validation failed.") =>
  res.status(400).json({
    success: false,
    code: "VALIDATION_ERROR",
    message,
    errors,
  });

const hasObjectBody = (req, res) => {
  if (
    !req.body ||
    typeof req.body !== "object" ||
    Array.isArray(req.body)
  ) {
    sendValidationError(res, {
      body: "A JSON object is required.",
    });
    return false;
  }

  return true;
};

const normalizeEmail = (email) =>
  typeof email === "string" ? email.trim().toLowerCase() : "";

const isValidEmail = (email) =>
  typeof email === "string" &&
  email.length <= 254 &&
  emailRegex.test(email.trim());

const getPasswordError = (password, requireStrength = true) => {
  if (typeof password !== "string" || password.length === 0) {
    return "Password is required.";
  }

  if (Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES) {
    return "Password must not exceed 72 bytes.";
  }

  if (password.length < 8) {
    return "Password must contain at least 8 characters.";
  }

  if (
    requireStrength &&
    (!/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password))
  ) {
    return passwordRequirements;
  }

  return "";
};

export const validateRegistration = (req, res, next) => {
  if (!hasObjectBody(req, res)) return;

  const { fullName, email, password, confirmPassword } = req.body;
  const normalizedEmail = normalizeEmail(email);
  const trimmedFullName =
    typeof fullName === "string" ? fullName.trim() : "";
  const errors = {};

  if (
    trimmedFullName.length < 2 ||
    trimmedFullName.length > 100
  ) {
    errors.fullName = "Full name must contain 2 to 100 characters.";
  }

  if (!isValidEmail(normalizedEmail)) {
    errors.email = "Enter a valid email address.";
  }

  const passwordError = getPasswordError(password);
  if (passwordError) {
    errors.password = passwordError;
  }

  if (typeof confirmPassword !== "string" || !confirmPassword) {
    errors.confirmPassword = "Confirm password is required.";
  } else if (password !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  if (Object.keys(errors).length > 0) {
    return sendValidationError(res, errors);
  }

  req.body.email = normalizedEmail;
  req.body.fullName = trimmedFullName;
  next();
};

export const validateEmailVerification = (req, res, next) => {
  if (!hasObjectBody(req, res)) return;

  const { email, otp } = req.body;
  const normalizedEmail = normalizeEmail(email);
  const errors = {};

  if (!isValidEmail(normalizedEmail)) {
    errors.email = "A valid email address is required.";
  }

  if (typeof otp !== "string" || !/^\d{6}$/.test(otp)) {
    errors.otp = "OTP must contain exactly six digits.";
  }

  if (Object.keys(errors).length > 0) {
    return sendValidationError(res, errors);
  }

  req.body.email = normalizedEmail;
  next();
};

export const validateResendOTP = (req, res, next) => {
  if (!hasObjectBody(req, res)) return;

  const { email } = req.body;
  const normalizedEmail = normalizeEmail(email);

  if (!isValidEmail(normalizedEmail)) {
    return sendValidationError(res, {
      email: "Enter a valid email address.",
    });
  }

  req.body.email = normalizedEmail;
  next();
};

export const validateLogin = (req, res, next) => {
  if (!hasObjectBody(req, res)) return;

  const { email, password } = req.body;
  const normalizedEmail = normalizeEmail(email);
  const errors = {};

  if (!isValidEmail(normalizedEmail)) {
    errors.email = "Enter a valid email address.";
  }

  if (typeof password !== "string" || password.length === 0) {
    errors.password = "Password is required.";
  } else if (Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES) {
    errors.password = "Password must not exceed 72 bytes.";
  }

  if (Object.keys(errors).length > 0) {
    return sendValidationError(res, errors);
  }

  req.body.email = normalizedEmail;
  next();
};

export const validateForgotPassword = (req, res, next) => {
  if (!hasObjectBody(req, res)) return;

  const normalizedEmail = normalizeEmail(req.body.email);

  if (!isValidEmail(normalizedEmail)) {
    return sendValidationError(res, {
      email: "Enter a valid email address.",
    });
  }

  req.body.email = normalizedEmail;
  next();
};

export const validateResetPassword = (req, res, next) => {
  if (!hasObjectBody(req, res)) return;

  const { token, password, confirmPassword } = req.body;
  const errors = {};

  if (typeof token !== "string" || !/^[a-f\d]{64}$/i.test(token)) {
    errors.token = "A valid reset token is required.";
  }

  const passwordError = getPasswordError(password);
  if (passwordError) {
    errors.password = passwordError;
  }

  if (confirmPassword !== undefined) {
    if (typeof confirmPassword !== "string" || !confirmPassword) {
      errors.confirmPassword = "Confirm password is required.";
    } else if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }
  }

  if (Object.keys(errors).length > 0) {
    return sendValidationError(res, errors);
  }

  next();
};
