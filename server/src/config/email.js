
import nodemailer from "nodemailer";

/**
 * SMTP configuration
 */
const smtpPort = Number(process.env.SMTP_PORT || 587);

const smtpHost = process.env.SMTP_HOST || "smtp-relay.brevo.com";

if (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535) {
  throw new Error("Invalid SMTP_PORT configuration.");
}

/**
 * Nodemailer transporter
 */
const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpPort === 465,
  requireTLS: smtpPort !== 465,

  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },

  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 20000,
});

/**
 * Get and validate sender information.
 */
const getSender = () => {
  const {
    SMTP_FROM_EMAIL,
    SMTP_FROM_NAME,
    SMTP_USER,
    SMTP_PASSWORD,
  } = process.env;

  if (!SMTP_FROM_EMAIL || !SMTP_FROM_NAME) {
    throw new Error(
      "Missing SMTP_FROM_EMAIL or SMTP_FROM_NAME configuration."
    );
  }

  if (!SMTP_USER || !SMTP_PASSWORD) {
    throw new Error(
      "Missing Brevo SMTP credentials. Configure SMTP_USER and SMTP_PASSWORD."
    );
  }

  if (
    SMTP_FROM_EMAIL === "your-verified-sender@your-domain.com"
  ) {
    throw new Error(
      "Replace SMTP_FROM_EMAIL with your verified Brevo sender address."
    );
  }

  return {
    name: SMTP_FROM_NAME,
    address: SMTP_FROM_EMAIL,
  };
};

/**
 * Escape user-provided values before inserting them into HTML.
 */
const escapeHtml = (value = "") => {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
};

/**
 * Shared email delivery function.
 */
const sendEmail = async ({ to, subject, html, text }) => {
  if (!to || !subject || !html) {
    throw new Error("Email recipient, subject, and content are required.");
  }

  try {
    const info = await transporter.sendMail({
      from: getSender(),
      to,
      subject,
      html,
      text,
    });

    return {
      success: true,
      messageId: info.messageId,
    };
  } catch (error) {
    console.error("Email delivery failed", {
      code: error.code,
      responseCode: error.responseCode,
      command: error.command,
      response:
        typeof error.response === "string"
          ? error.response.slice(0, 300)
          : undefined,
    });

    throw Object.assign(
      new Error("Email delivery is temporarily unavailable."),
      {
        statusCode: 503,
        apiCode: "EMAIL_DELIVERY_UNAVAILABLE",
        cause: error,
      }
    );
  }
};

/**
 * Send account verification OTP.
 */
export const sendVerificationEmail = async (
  email,
  fullName,
  otp
) => {
  const safeName = escapeHtml(fullName);

  const safeOtp = escapeHtml(otp);

  return sendEmail({
    to: email,
    subject: "Verify your Relayo account",

    text: `
Welcome to Relayo, ${fullName}!

Your account verification code is: ${otp}

This code expires in 5 minutes.

If you did not create this account, you can ignore this email.

Relayo Team
    `,

    html: `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Verify your Relayo account</title>
        </head>

        <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 24px;">

          <div style="max-width: 500px; margin: auto; background: #ffffff; padding: 32px; border-radius: 8px;">

            <h2>Welcome to Relayo, ${safeName}!</h2>

            <p>
              Thank you for creating your Relayo account.
              Use the verification code below to activate your account.
            </p>

            <div style="text-align: center; padding: 20px; background: #f4f4f4; border-radius: 8px;">

              <h1 style="letter-spacing: 8px; margin: 0;">
                ${safeOtp}
              </h1>

            </div>

            <p>This code expires in <strong>5 minutes</strong>.</p>

            <p>
              If you did not create this account,
              you can safely ignore this email.
            </p>

            <p>Regards,<br />Relayo Team</p>

          </div>

        </body>
      </html>
    `,
  });
};

/**
 * Send password reset email.
 */
export const sendPasswordResetEmail = async (
  email,
  fullName,
  resetToken
) => {
  const safeName = escapeHtml(fullName);

  const clientUrl = process.env.CLIENT_URL;

  if (!clientUrl) {
    throw new Error("CLIENT_URL is not configured.");
  }

  let resetUrl;

  try {
    const baseUrl = new URL(clientUrl);

    if (!["http:", "https:"].includes(baseUrl.protocol)) {
      throw new Error("Invalid frontend URL protocol.");
    }

    resetUrl = new URL("/reset-password", baseUrl);
    resetUrl.searchParams.set("token", resetToken);
  } catch {
    throw new Error("Invalid CLIENT_URL configuration.");
  }

  const safeResetUrl = escapeHtml(resetUrl.toString());

  return sendEmail({
    to: email,
    subject: "Reset your Relayo password",

    text: `
Hello ${fullName},

We received a request to reset your Relayo password.

Use the following link to reset your password:

${resetUrl.toString()}

This link expires in 10 minutes.

If you did not request this, you can ignore this email.

Relayo Team
    `,

    html: `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Reset your Relayo password</title>
        </head>

        <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 24px;">

          <div style="max-width: 500px; margin: auto; background: #ffffff; padding: 32px; border-radius: 8px;">

            <h2>Hello ${safeName},</h2>

            <p>
              We received a request to reset your Relayo password.
            </p>

            <p>
              Click the button below to create a new password.
            </p>

            <div style="text-align: center; margin: 30px 0;">

              <a
                href="${safeResetUrl}"
                style="background-color: #2563eb; color: #ffffff; padding: 14px 24px; text-decoration: none; border-radius: 6px; display: inline-block;"
              >
                Reset Password
              </a>

            </div>

            <p>
              This link expires in <strong>10 minutes</strong>.
            </p>

            <p>
              If you did not request this, you can safely ignore this email.
            </p>

            <p>Regards,<br />Relayo Team</p>

          </div>

        </body>
      </html>
    `,
  });
};
