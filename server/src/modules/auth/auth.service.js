
import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";

import * as authRepository from "./auth.repository.js";
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
} from "../../config/email.js";

const OTP_EXPIRY_MINUTES = 5;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const SALT_ROUNDS = 12;
const PASSWORD_RESET_EXPIRY_MINUTES = 10;

const authError = (message, statusCode) =>
  Object.assign(new Error(message), { statusCode });

const generateOTP = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

const hashOTP = (otp) => {
  return crypto
    .createHash("sha256")
    .update(otp)
    .digest("hex");
};

const createOTPExpiry = () => {
  return new Date(
    Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
  );
};

export const registerUser = async ({
  fullName,
  email,
  password,
}) => {
  const existingUser =
    await authRepository.findUserByEmail(email);

  if (existingUser?.isEmailVerified) {
    throw authError("An account with this email already exists.", 409);
  }

  const hashedPassword = await bcrypt.hash(
    password,
    SALT_ROUNDS
  );

  const otp = generateOTP();

  const user = existingUser
    ? await authRepository.updateUser(existingUser.id, {
        fullName,
        password: hashedPassword,
      })
    : await authRepository.createUser({
        fullName,
        email,
        password: hashedPassword,
        isEmailVerified: false,
      });

  await authRepository.deleteVerificationTokens(user.id);

  await authRepository.createVerificationToken({
    userId: user.id,
    token: hashOTP(otp),
    expiresAt: createOTPExpiry(),
  });

  try {
    await sendVerificationEmail(email, fullName, otp);
  } catch (error) {
    console.error("Verification email delivery failed", {
      code: error.code,
      responseCode: error.responseCode,
    });

    const deliveryError = new Error(
      "Account created, but the verification email could not be sent. Check the Brevo SMTP settings and try again."
    );
    deliveryError.statusCode = 503;
    throw deliveryError;
  }

  return {
    email: user.email,
    message: "Registration successful. Check your email for the verification code.",
  };
};

export const verifyEmail = async ({ email, otp }) => {
  const user = await authRepository.findUserByEmail(email);

  if (!user) {
    throw authError("Invalid verification request.", 400);
  }

  if (user.isEmailVerified) {
    throw authError("This email has already been verified.", 409);
  }

  const verificationToken =
    await authRepository.findVerificationToken(user.id);

  if (!verificationToken) {
    throw authError("No active verification code. Request a new one.", 400);
  }

  if (verificationToken.expiresAt < new Date()) {
    throw authError("Verification code has expired.", 400);
  }

  if (
    typeof verificationToken.attemptCount === "number" &&
    verificationToken.attemptCount >= OTP_MAX_ATTEMPTS
  ) {
    throw authError(
      "Too many invalid attempts. Request a new verification code.",
      429
    );
  }

  const submittedHash = hashOTP(otp);

  const isValid = crypto.timingSafeEqual(
    Buffer.from(submittedHash, "hex"),
    Buffer.from(verificationToken.token, "hex")
  );

  if (!isValid) {
    await authRepository.updateVerificationToken(
      verificationToken.id,
      {
        attemptCount: (verificationToken.attemptCount || 0) + 1,
      }
    );
    throw authError("Invalid verification code.", 400);
  }

  await authRepository.verifyUserEmail(user.id);

  return {
    email: user.email,
    message: "Email verified successfully. Your account is now active.",
  };
};

export const resendOTP = async (email) => {
  const user = await authRepository.findUserByEmail(email);

  if (!user || user.isEmailVerified) {
    throw authError("Unable to process this verification request.", 400);
  }

  const currentToken =
    await authRepository.findVerificationToken(user.id);
  if (
    currentToken?.lastSentAt &&
    Date.now() - new Date(currentToken.lastSentAt).getTime() <
      OTP_RESEND_COOLDOWN_MS
  ) {
    throw authError(
      "Please wait before requesting another verification code.",
      429
    );
  }

  const otp = generateOTP();

  await authRepository.deleteVerificationTokens(user.id);

  await authRepository.createVerificationToken({
    userId: user.id,
    token: hashOTP(otp),
    expiresAt: createOTPExpiry(),
  });

  await sendVerificationEmail(user.email, user.fullName, otp);

  return {
    email: user.email,
    message: "A new verification code has been sent.",
  };
};

export const loginUser = async ({ email, password }) => {
  const user = await authRepository.findUserByEmail(email);

  if (!user) {
    throw authError("Invalid email or password.", 401);
  }

  const passwordMatches = await bcrypt.compare(password, user.password);
  if (!passwordMatches) {
    throw authError("Invalid email or password.", 401);
  }

  if (!user.isEmailVerified) {
    throw authError("Please verify your email before logging in.", 403);
  }

  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw authError(
      "Authentication is not configured. Set JWT_SECRET to a random value of at least 32 bytes.",
      500
    );
  }

  const token = jwt.sign(
    { sub: user.id, email: user.email },
    secret,
    { expiresIn: "7d" }
  );

  return {
    token,
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
    },
  };
};

export const requestPasswordReset = async (email) => {
  const user = await authRepository.findUserByEmail(email);
  if (!user || !user.isEmailVerified) {
    return;
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  await authRepository.deletePasswordResetTokens(user.id);
  await authRepository.createPasswordResetToken({
    userId: user.id,
    token: tokenHash,
    expiresAt: new Date(
      Date.now() + PASSWORD_RESET_EXPIRY_MINUTES * 60 * 1000
    ),
  });

  await sendPasswordResetEmail(user.email, user.fullName, resetToken);
};

export const resetPassword = async ({ token, password }) => {
  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const resetToken =
    await authRepository.findPasswordResetToken(tokenHash);

  if (!resetToken) {
    throw authError("Invalid or expired reset token.", 400);
  }
  const maximumExpiry = new Date(
    new Date(resetToken.createdAt).getTime() +
      PASSWORD_RESET_EXPIRY_MINUTES * 60 * 1000
  );
  if (
    resetToken.expiresAt < new Date() ||
    maximumExpiry < new Date()
  ) {
    await authRepository.deletePasswordResetTokens(resetToken.userId);
    throw authError("Invalid or expired reset token.", 400);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  await authRepository.updatePasswordAndConsumeResetToken(
    resetToken.userId,
    passwordHash,
    resetToken.id
  );

  return {
    message: "Password reset successfully.",
  };
};