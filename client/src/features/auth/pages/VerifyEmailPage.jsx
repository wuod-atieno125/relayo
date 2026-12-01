import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import AuthMessage from "../components/AuthMessage";
import OTPInput from "../components/OTPInput";
import useVerifyOTP from "../hooks/useVerifyOTP";

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || "";
  const {
    otp,
    loading,
    resending,
    cooldown,
    error,
    message,
    setOtp,
    verify,
    resend,
  } = useVerifyOTP(email);

  const handleOTPChange = (nextOtp) => {
    setOtp(nextOtp);

    if (/^\d{6}$/.test(nextOtp)) {
      void verify(nextOtp).then((success) => {
        if (success) {
          navigate("/login", {
            replace: true,
            state: { message: "Email verified successfully. Please sign in." },
          });
        }
      });
    }
  };

  return (
    <AuthLayout
      title="Verify your email"
      subtitle={
        email
          ? `Enter or paste the six-digit code sent to ${email}. It will be verified automatically.`
          : "Enter or paste the six-digit verification code sent to your email. It will be verified automatically."
      }
      footer={
        <>
          <Link to="/register">Back to registration</Link>
          {" | "}
          <Link to="/login">Back to login</Link>
        </>
      }
    >
      <div className="auth-form">
        {location.state?.message && (
          <div className="auth-success-message">{location.state.message}</div>
        )}
        {message && <div className="auth-success-message">{message}</div>}
        {error && <AuthMessage key={error} message={error} />}

        <OTPInput
          value={otp}
          onChange={handleOTPChange}
          error=""
          disabled={loading || !email}
        />

        {loading && <p role="status">Verifying code...</p>}

        <button
          type="button"
          className="auth-submit"
          disabled={resending || loading || !email || cooldown > 0}
          onClick={resend}
        >
          {resending
            ? "Sending..."
            : cooldown > 0
              ? `Resend in ${cooldown}s`
              : "Resend OTP"}
        </button>
      </div>
    </AuthLayout>
  );
}
