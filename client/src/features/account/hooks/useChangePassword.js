import { useState } from "react";
import { accountApi } from "../api/accountApi";
import { validatePasswordChange } from "../schemas/accountValidation";

const emptyForm = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export default function useChangePassword() {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
    setError("");
    setSuccess("");
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const validationErrors = validatePasswordChange(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return false;

    setSaving(true);
    try {
      const result = await accountApi.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setForm(emptyForm);
      setSuccess(result.message || "Your password was updated.");
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    form,
    errors,
    error,
    success,
    saving,
    handleChange,
    submit,
  };
}
