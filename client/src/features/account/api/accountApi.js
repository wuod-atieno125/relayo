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

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    const details =
      result.errors && typeof result.errors === "object"
        ? Object.values(result.errors).filter(
            (detail) => typeof detail === "string"
          )
        : [];
    const error = new Error(
      [result.message || "Request failed. Please try again.", ...details].join(
        " "
      )
    );
    error.status = response.status;
    error.code = result.code;
    error.details = result.errors;
    throw error;
  }

  return result;
}

const getUser = (result) => {
  const user = result.data?.user ?? result.data;
  if (!user || typeof user !== "object" || !user.id || !user.email) {
    throw new Error("The server returned an invalid account profile.");
  }
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    createdAt: user.createdAt,
  };
};

export const accountApi = {
  async getProfile() {
    return getUser(await request("/account/me"));
  },

  async updateProfile(fullName) {
    return getUser(
      await request("/account/me", {
        method: "PATCH",
        body: JSON.stringify({ fullName }),
      })
    );
  },

  changePassword({ currentPassword, newPassword }) {
    return request("/account/me/password", {
      method: "PUT",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  deleteAccount() {
    return request("/account/me", {
      method: "DELETE",
    });
  },
};
