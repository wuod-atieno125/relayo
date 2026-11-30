
import { useState } from "react";
import { authApi } from "../api/authApi";
import { validateForgotPassword } from "../schemas/authValidation";

export default function useForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setEmail(e.target.value);
    setError("");
    setServerError("");
  };

  const submitForgotPassword = async () => {
    const validationErrors = validateForgotPassword({ email });

    setError(validationErrors.email || "");
    setServerError("");

    if (Object.keys(validationErrors).length > 0) {
      return false;
    }

    try {
      setLoading(true);

      await authApi.forgotPassword(email.trim());

      setSubmitted(true);
      return true;
    } catch (error) {
      setServerError(error.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEmail("");
    setError("");
    setServerError("");
    setSubmitted(false);
  };

  return {
    email,
    error,
    serverError,
    loading,
    submitted,
    handleChange,
    submitForgotPassword,
    resetForm,
  };
}
