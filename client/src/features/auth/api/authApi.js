
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:5000/api/v1";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const details =
      data.errors && typeof data.errors === "object"
        ? Object.values(data.errors).filter(
            (detail) => typeof detail === "string"
          )
        : [];
    const message = [
      data.message || data.error || "Request failed. Please try again.",
      ...details,
    ].join(" ");
    const error = new Error(message);
    error.code = data.code;
    error.status = response.status;
    error.details = data.errors;
    throw error;
  }

  return data;
}

export const authApi = {
  login(credentials) {
    return request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
  },

  register(userData) {
    return request("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  },

  verifyEmailOTP(email, otp) {
    return request("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ email, otp }),
    });
  },

  resendEmailOTP(email) {
    return request("/auth/resend-otp", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  forgotPassword(email) {
    return request("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  resetPassword(token, password) {
    return request("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    });
  },

  logout() {
    return request("/auth/logout", {
      method: "POST",
    });
  },
};
