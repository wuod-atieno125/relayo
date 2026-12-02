

import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import AuthMessage from "../components/AuthMessage";
import PasswordInput from "../components/PasswordInput";
import useLogin from "../hooks/useLogin";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    form,
    errors,
    loading,
    serverError,
    handleChange,
    submitLogin,
  } = useLogin();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const success = await submitLogin();

    if (success) {
      navigate(location.state?.from || "/conversations", {
        replace: true,
      });
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue your conversations."
      footer={
        <>
          Don't have an account?{" "}
          <Link to="/register">Create an account</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {location.state?.message && (
          <div className="auth-success-message">
            {location.state.message}
          </div>
        )}

        {serverError && (
          <AuthMessage key={serverError} message={serverError} />
        )}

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
            aria-invalid={Boolean(errors.email)}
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
        />

        <div className="auth-options">
          <label className="remember-option">
            <input type="checkbox" />
            <p>Remember me</p>
          </label>

          <Link to="/forgot-password">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          className="auth-submit"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </AuthLayout>
  );
}
