

import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import PasswordInput from "../components/PasswordInput";
import useRegister from "../hooks/useRegister";

export default function RegisterPage() {
  const navigate = useNavigate();

  const {
    form,
    errors,
    loading,
    serverError,
    handleChange,
    submitRegistration,
  } = useRegister();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const success = await submitRegistration();

    if (success) {
      navigate("/login", {
        replace: true,
        state: {
          message: "Account created successfully. Please sign in.",
        },
      });
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join Relayo and start connecting with people."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login">Sign in</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {serverError && (
          <div className="auth-alert">{serverError}</div>
        )}

        <div className="auth-field">
          <label htmlFor="name">Full name</label>

          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            placeholder="Your full name"
            autoComplete="name"
            required
          />

          {errors.name && (
            <span className="field-error">{errors.name}</span>
          )}
        </div>

        <div className="auth-field">
          <label htmlFor="email">Email address</label>

          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />

          {errors.email && (
            <span className="field-error">{errors.email}</span>
          )}
        </div>

        <PasswordInput
          label="Password"
          name="password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="new-password"
        />

        <PasswordInput
          label="Confirm password"
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          placeholder="Confirm your password"
          autoComplete="new-password"
        />

        <p className="auth-hint">
          Use at least 8 characters, including uppercase,
          lowercase and a number.
        </p>

        <button
          type="submit"
          className="auth-submit"
          disabled={loading}
        >
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}
