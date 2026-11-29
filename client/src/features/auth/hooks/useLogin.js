
import { useState } from "react";
import { authApi } from "../api/authApi";
import { validateLogin } from "../schemas/authValidation";

const initialForm = {
  email: "",
  password: "",
};

export default function useLogin() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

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

  const submitLogin = async () => {
    const validationErrors = validateLogin(form);

    setErrors(validationErrors);
    setServerError("");

    if (Object.keys(validationErrors).length > 0) {
      return false;
    }

    try {
      setLoading(true);

      await authApi.login({
        email: form.email.trim(),
        password: form.password,
      });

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
    loading,
    serverError,
    handleChange,
    submitLogin,
  };
}
