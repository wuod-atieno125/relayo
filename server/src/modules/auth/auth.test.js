
import test from "node:test";
import assert from "node:assert/strict";

import {
  validateRegistration,
  validateEmailVerification,
  validateResendOTP,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
} from "./auth.validation.js";

const runMiddleware = (middleware, body) => {
  const req = { body };
  let responseStatus = 200;
  let responseBody;
  let nextCalled = false;

  const res = {
    status(code) {
      responseStatus = code;
      return this;
    },

    json(data) {
      responseBody = data;
      return this;
    },
  };

  middleware(req, res, () => {
    nextCalled = true;
  });

  return {
    req,
    responseStatus,
    responseBody,
    nextCalled,
  };
};

test("Registration accepts valid user information", () => {
  const result = runMiddleware(validateRegistration, {
    fullName: "John Doe",
    email: "JOHN@example.com",
    password: "Password123",
    confirmPassword: "Password123",
  });

  assert.equal(result.nextCalled, true);
  assert.equal(result.req.body.email, "john@example.com");
});

test("Registration rejects invalid email", () => {
  const result = runMiddleware(validateRegistration, {
    fullName: "John Doe",
    email: "invalid-email",
    password: "Password123",
    confirmPassword: "Password123",
  });

  assert.equal(result.responseStatus, 400);
  assert.equal(result.nextCalled, false);
});

test("Registration rejects a non-object request body", () => {
  const result = runMiddleware(validateRegistration, null);

  assert.equal(result.responseStatus, 400);
  assert.equal(result.responseBody.code, "VALIDATION_ERROR");
  assert.equal(result.responseBody.errors.body, "A JSON object is required.");
  assert.equal(result.nextCalled, false);
});

test("Registration rejects non-string fields and weak passwords", () => {
  const result = runMiddleware(validateRegistration, {
    fullName: { value: "John Doe" },
    email: ["john@example.com"],
    password: "password",
    confirmPassword: "password",
  });

  assert.equal(result.responseStatus, 400);
  assert.ok(result.responseBody.errors.fullName);
  assert.ok(result.responseBody.errors.email);
  assert.ok(result.responseBody.errors.password);
  assert.equal(result.nextCalled, false);
});

test("Registration rejects mismatched passwords", () => {
  const result = runMiddleware(validateRegistration, {
    fullName: "John Doe",
    email: "john@example.com",
    password: "Password123",
    confirmPassword: "Password456",
  });

  assert.equal(result.responseStatus, 400);
});

test("Email verification accepts a six-digit OTP", () => {
  const result = runMiddleware(validateEmailVerification, {
    email: "john@example.com",
    otp: "123456",
  });

  assert.equal(result.nextCalled, true);
});

test("Email verification rejects an invalid OTP format", () => {
  const result = runMiddleware(validateEmailVerification, {
    email: "john@example.com",
    otp: "12345",
  });

  assert.equal(result.responseStatus, 400);
  assert.ok(result.responseBody.errors.otp);
  assert.equal(result.nextCalled, false);
});

test("Email verification rejects numeric OTP values", () => {
  const result = runMiddleware(validateEmailVerification, {
    email: "john@example.com",
    otp: 123456,
  });

  assert.equal(result.responseStatus, 400);
  assert.equal(result.nextCalled, false);
});

test("OTP resend accepts a valid email", () => {
  const result = runMiddleware(validateResendOTP, {
    email: "john@example.com",
  });

  assert.equal(result.nextCalled, true);
});

test("Login accepts valid email and password", () => {
  const result = runMiddleware(validateLogin, {
    email: "JOHN@example.com",
    password: "Password123",
  });

  assert.equal(result.nextCalled, true);
  assert.equal(result.req.body.email, "john@example.com");
});

test("Login rejects a non-string password", () => {
  const result = runMiddleware(validateLogin, {
    email: "john@example.com",
    password: ["Password123"],
  });

  assert.equal(result.responseStatus, 400);
  assert.ok(result.responseBody.errors.password);
  assert.equal(result.nextCalled, false);
});

test("Forgot password accepts a valid email", () => {
  const result = runMiddleware(validateForgotPassword, {
    email: "john@example.com",
  });

  assert.equal(result.nextCalled, true);
});

test("Reset password rejects mismatched passwords", () => {
  const result = runMiddleware(validateResetPassword, {
    token: "a".repeat(64),
    password: "Password123",
    confirmPassword: "Password456",
  });

  assert.equal(result.responseStatus, 400);
  assert.ok(result.responseBody.errors.confirmPassword);
  assert.equal(result.nextCalled, false);
});

test("Reset password rejects malformed token and weak password", () => {
  const result = runMiddleware(validateResetPassword, {
    token: "invalid-token",
    password: "password",
  });

  assert.equal(result.responseStatus, 400);
  assert.ok(result.responseBody.errors.token);
  assert.ok(result.responseBody.errors.password);
  assert.equal(result.nextCalled, false);
});