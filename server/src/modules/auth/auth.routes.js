
import { Router } from "express";

import {
  register,
  verifyEmail,
  resendOTP,
  login,
  forgotPassword,
  resetPassword,
  logout,
} from "./auth.controller.js";

import {
  validateRegistration,
  validateEmailVerification,
  validateResendOTP,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
} from "./auth.validation.js";

const router = Router();

router.post(
  "/register",
  validateRegistration,
  register
);

router.post(
  "/verify-email",
  validateEmailVerification,
  verifyEmail
);

router.post(
  "/resend-otp",
  validateResendOTP,
  resendOTP
);

router.post("/login", validateLogin, login);
router.post("/forgot-password", validateForgotPassword, forgotPassword);
router.post("/reset-password", validateResetPassword, resetPassword);
router.post("/logout", logout);

export default router;