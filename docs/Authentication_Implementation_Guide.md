# Authentication Implementation Guide

## 1. Overview

This guide documents the authentication work implemented for Relayo.

The authentication module now supports:

1. Account registration.
2. Email verification with a six-digit OTP.
3. OTP resend with a cooldown.
4. Login for verified accounts.
5. Forgot-password requests.
6. Password reset using a time-limited token.
7. Logout and session cookie removal.

## 2. Frontend Changes

### 2.1 Registration

The registration page now:

1. Uses `fullName` as the registration field name.
2. Sends `fullName`, `email`, `password`, and `confirmPassword` to the backend.
3. Validates the name, email, password strength, and password confirmation.
4. Redirects a successful registration to `/verify-email`.
5. Preserves the registered email in the verification-page navigation state.

### 2.2 Email Verification

The verification page was added at `/verify-email`.

The page provides:

1. Six individual OTP input fields.
2. Numeric-only input.
3. Automatic focus movement between fields.
4. Backspace navigation.
5. Pasting or device autofill of the six-digit OTP.
6. Automatic account verification when all six digits are entered.
7. OTP resend functionality.
8. A 60-second resend cooldown.
9. Success and error messages.

The reusable verification components and hook are located in:

- `client/src/features/auth/components/OTPInput.jsx`
- `client/src/features/auth/hooks/useVerifyOTP.js`
- `client/src/features/auth/pages/VerifyEmailPage.jsx`

### 2.3 Login

The login page continues to use the existing authentication layout and password input component.

It now has corresponding backend login support and redirects verified users to the conversations area after successful authentication.

### 2.4 Forgot Password

The forgot-password page accepts an email address and calls the forgot-password API.

It returns a generic confirmation so that account existence is not disclosed.

### 2.5 Reset Password

The reset-password page reads the reset token from the `token` URL parameter.

It validates:

1. Password length.
2. Uppercase and lowercase characters.
3. At least one numeric character.
4. Confirmation that both password fields match.

## 3. Frontend API Changes

Authentication API requests remain centralized in:

- `client/src/features/auth/api/authApi.js`

The API module now supports:

1. `authApi.register()`
2. `authApi.verifyEmailOTP()`
3. `authApi.resendEmailOTP()`
4. `authApi.login()`
5. `authApi.forgotPassword()`
6. `authApi.resetPassword()`
7. `authApi.logout()`

Failed API responses use a consistent JSON shape:

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Validation failed.",
  "errors": {
    "email": "Enter a valid email address."
  }
}
```

The frontend displays concise authentication error notices with a short fade-out and dismisses them after three seconds.

## 4. Backend Changes

### 4.1 Authentication Routes

The backend routes are registered under `/api/v1/auth`.

| Operation | Method | Endpoint |
|---|---|---|
| Register | `POST` | `/api/v1/auth/register` |
| Verify email | `POST` | `/api/v1/auth/verify-email` |
| Resend OTP | `POST` | `/api/v1/auth/resend-otp` |
| Login | `POST` | `/api/v1/auth/login` |
| Forgot password | `POST` | `/api/v1/auth/forgot-password` |
| Reset password | `POST` | `/api/v1/auth/reset-password` |
| Logout | `POST` | `/api/v1/auth/logout` |

The route definitions are in:

- `server/src/modules/auth/auth.routes.js`

### 4.2 Registration

Registration now:

1. Validates and normalizes the request.
2. Creates or updates an unverified account.
3. Hashes the password with bcrypt.
4. Generates a cryptographically random six-digit OTP.
5. Stores the OTP hash instead of the plain OTP.
6. Sets OTP expiry to 5 minutes.
7. Sends the OTP through the configured email service.

### 4.3 OTP Verification

OTP verification now:

1. Finds the user by normalized email.
2. Rejects already-verified accounts.
3. Checks that an active OTP exists.
4. Checks expiry.
5. Limits verification attempts to five.
6. Uses timing-safe comparison for OTP validation.
7. Marks the account as verified.
8. Deletes verification records after success.

### 4.4 OTP Resend

OTP resend now:

1. Rejects unknown or already-verified accounts.
2. Applies a 60-second resend cooldown.
3. Deletes the previous OTP.
4. Creates a new hashed OTP.
5. Updates the resend timestamp.
6. Sends the new OTP through email.

### 4.5 Login

Login now:

1. Finds the account by email.
2. Compares the submitted password with the bcrypt hash.
3. Rejects unverified accounts.
4. Issues a signed JWT with a seven-day lifetime.
5. Stores the JWT in an HTTP-only session cookie.
6. Returns the authenticated user's basic details.

The session cookie is disabled for JavaScript access and is removed during logout or password reset.

The JWT signing key is configured by `JWT_SECRET`. It must be a random value of at least 32 bytes. Generate one locally with:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

### 4.6 Forgot Password

Forgot-password requests now:

1. Look up the email address.
2. Return a generic response for unknown or unverified accounts.
3. Generate a cryptographically secure reset token.
4. Store only the reset-token hash.
5. Set reset-token expiry to 10 minutes.
6. Send a reset link by email.

### 4.7 Password Reset

Password reset now:

1. Validates the new password.
2. Hashes the reset token from the URL.
3. Finds the matching database record.
4. Rejects missing or expired tokens.
5. Hashes and saves the new password.
6. Deletes the consumed reset token.

## 5. Database Changes

The Prisma contract was updated to include:

1. A `PasswordResetToken` model.
2. OTP attempt count metadata.
3. OTP last-resend metadata.

The authentication contracts are maintained in:

- `server/prisma/contract.prisma`
- `server/prisma/contract.json`
- `server/prisma/contract.d.ts`

A migration was planned at:

- `server/migrations/app/20261201T0904_migration`

Apply it with:

```bash
cd server
npm run prisma:migrate
```

Generate or refresh the Prisma contract with:

```bash
cd server
npm run prisma:emit
```

## 6. Routing and Application Integration

The frontend routes now include:

| Route | Page |
|---|---|
| `/register` | Registration |
| `/verify-email` | Email OTP verification |
| `/login` | Login |
| `/forgot-password` | Forgot password |
| `/reset-password` | Reset password |

Routing is registered in:

- `client/src/app/routes.jsx`
- `client/src/features/auth/index.js`

## 7. Security Changes

The backend application now:

1. Uses Helmet security headers.
2. Configures CORS for the frontend origin.
3. Parses cookies with `cookie-parser`.
4. Stores OTPs and reset tokens only as hashes.
5. Uses bcrypt for password hashing.
6. Uses HTTP-only authentication cookies.
7. Returns generic forgot-password responses.
8. Uses centralized authentication error responses.

## 8. Brevo SMTP Configuration

The backend email service uses Brevo's SMTP relay through Nodemailer. Configure these values in the ignored local `server/.env` file:

| Variable | Value |
|---|---|
| `SMTP_HOST` | `smtp-relay.brevo.com` |
| `SMTP_PORT` | `587` |
| `SMTP_USER` | SMTP login shown in Brevo's SMTP settings; this is not necessarily the account email |
| `SMTP_PASSWORD` | Brevo SMTP key; do not use the Brevo API key |
| `SMTP_FROM_EMAIL` | Sender email address verified in Brevo |
| `SMTP_FROM_NAME` | Display name, normally `Relayo` |
| `JWT_SECRET` | Random session-token signing secret of at least 32 bytes |
| `CLIENT_URL` | Frontend origin, for example `http://localhost:5173` |

Port 587 uses STARTTLS. Port 465 may be used for implicit TLS by setting `SMTP_PORT=465`.
The sender must be verified in Brevo. `server/.env.example` contains placeholders and is safe to commit; never commit `server/.env` or real SMTP/session credentials.

The local `server/.env` has been updated with the Brevo relay host and port, a generated 64-byte `JWT_SECRET`, and placeholders for the sender identity and frontend URL. Replace `SMTP_FROM_EMAIL` with an address verified in your Brevo account. Ensure the existing `SMTP_USER` and `SMTP_PASSWORD` values are your Brevo SMTP login and SMTP key; the SMTP key is different from the Brevo API key. The local `.env` file is permission-restricted and ignored by Git.

## 9. Local and Generated Files

The following files and directories must remain local and must not be committed:

1. `server/.env`
2. `server/src/config/.env.js`
3. `server/node_modules/`
4. `server/test-database.js`
5. `client/dist/`
6. `client/node_modules/`
7. Environment files matching `.env.*`

The ignore rules are defined in:

- `.gitignore`
- `server/.gitignore`
- `client/.gitignore`

`server/.env.example` is intentionally retained as a safe configuration template.

## 10. Package Locks

The package-lock files must remain tracked:

- `server/package-lock.json`
- `client/package-lock.json`

They ensure that dependency versions remain reproducible.

## 11. Validation Completed

The following checks passed:

1. Authentication unit tests: 9 tests passed.
2. Frontend production build: completed successfully.
3. Prisma contract emission: completed successfully.
4. Prisma migration planning: six operations planned.

The migration has not been applied to the database until the database migration command is run against the configured PostgreSQL database.
