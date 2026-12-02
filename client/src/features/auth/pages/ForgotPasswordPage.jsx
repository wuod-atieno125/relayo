

import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import AuthMessage from "../components/AuthMessage";
import useForgotPassword from "../hooks/useForgotPassword";

export default function ForgotPasswordPage() {
  const {
    email,
    error,
    serverError,
    loading,
    submitted,
    handleChange,
    submitForgotPassword,
    resetForm,
  } = useForgotPassword();

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitForgotPassword();
  };

  return (
    <AuthLayout
      title={submitted ? "Check your email" : "Forgot your password?"}
      subtitle={
        submitted
          ? "If an account exists for this email, reset instructions will be sent."
          : "Enter your registered email address to receive password reset instructions."
      }
      footer={<Link to="/login">Back to sign in</Link>}
    >
      {submitted ? (
        <div className="auth-success">
          <div className="success-icon">✓</div>

          <p>
            If an account exists for <strong>{email}</strong>,
            you will receive password reset instructions shortly.
          </p>

          <button
            type="button"
            className="auth-submit"
            onClick={resetForm}
          >
            Try another email
          </button>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit}>
          {serverError && (
            <AuthMessage key={serverError} message={serverError} />
          )}

          <div className="auth-field">
            <label htmlFor="email">Email address</label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />

            {error && (
              <span className="field-error">{error}</span>
            )}
          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Sending..." : "Send reset link"}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
