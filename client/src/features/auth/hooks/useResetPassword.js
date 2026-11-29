

import { useState } from "react";
import { authApi } from "../api/authApi";
import { validateResetPassword } from "../schemas/authValidation";

export default function useResetPassword(token) {
  const [form, setForm] = useState({
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setServerError("");
  };

  const submitResetPassword = async () => {
    if (!token) {
      setServerError("Invalid or missing reset token.");
      return false;
    }

    const validationErrors = validateResetPassword(form);

    setErrors(validationErrors);
    setServerError("");

    if (Object.keys(validationErrors).length > 0) {
      return false;
    }

    try {
      setLoading(true);

      await authApi.resetPassword(token, form.password);

      return true;
    } catch (error) {
      setServerError(error.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    form,
    errors,
    serverError,
    loading,
    handleChange,
    submitResetPassword,
  };
}
