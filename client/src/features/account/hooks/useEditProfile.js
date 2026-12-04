import { useState } from "react";
import { accountApi } from "../api/accountApi";
import { validateProfile } from "../schemas/accountValidation";

export default function useEditProfile(profile, onSaved) {
  const [fullName, setFullName] = useState(profile.fullName || "");
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setFieldError("");
    setSaved(false);

    const errors = validateProfile({ fullName });
    if (errors.fullName) {
      setFieldError(errors.fullName);
      return false;
    }

    setSaving(true);
    try {
      const updatedProfile = await accountApi.updateProfile(fullName.trim());
      onSaved(updatedProfile);
      setFullName(updatedProfile.fullName);
      setSaved(true);
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    fullName,
    setFullName,
    error,
    fieldError,
    saving,
    saved,
    submit,
  };
}
