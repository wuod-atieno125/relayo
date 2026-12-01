

import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import AuthMessage from "../components/AuthMessage";
import PasswordInput from "../components/PasswordInput";
import useResetPassword from "../hooks/useResetPassword";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token");

  const {
    form,
    errors,
    serverError,
    loading,
    handleChange,
    submitResetPassword,
  } = useResetPassword(token);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const success = await submitResetPassword();

    if (success) {
      navigate("/login", {
        replace: true,
        state: {
          message: "Password reset successfully. Please sign in.",
        },
      });
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Choose a new password for your Relayo account."
      footer={<Link to="/login">Back to sign in</Link>}
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {serverError && (
          <AuthMessage key={serverError} message={serverError} />
        )}

        <PasswordInput
          label="New password"
          name="password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          placeholder="Enter new password"
          autoComplete="new-password"
        />

        <PasswordInput
          label="Confirm new password"
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          placeholder="Confirm new password"
          autoComplete="new-password"
        />

        <button
          type="submit"
          className="auth-submit"
          disabled={loading || !token}
        >
          {loading ? "Updating password..." : "Reset password"}
        </button>
      </form>
    </AuthLayout>
  );
}
