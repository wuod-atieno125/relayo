import { useEffect, useRef, useState } from "react";
import { authApi } from "../api/authApi";

export default function useVerifyOTP(initialEmail = "") {
  const email = initialEmail;
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const verificationInProgress = useRef(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((previous) => Math.max(0, previous - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const updateOtp = (nextOtp) => {
    setOtp(nextOtp);
    setError("");
  };

  const verify = async (code = otp) => {
    if (!email) {
      setError("Email address is missing. Return to registration and try again.");
      return false;
    }
    if (!/^\d{6}$/.test(code)) {
      setError("Enter all six verification digits.");
      return false;
    }
    if (verificationInProgress.current) return false;

    verificationInProgress.current = true;
    try {
      setLoading(true);
      setError("");
      await authApi.verifyEmailOTP(email, code);
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    } finally {
      verificationInProgress.current = false;
      setLoading(false);
    }
  };

  const resend = async () => {
    if (cooldown > 0) return;
    try {
      setResending(true);
      setError("");
      setMessage("");
      const response = await authApi.resendEmailOTP(email);
      setMessage(response.message || "A new verification code has been sent.");
      setCooldown(60);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setResending(false);
    }
  };

  return {
    email,
    otp,
    loading,
    resending,
    cooldown,
    error,
    message,
    setOtp: updateOtp,
    verify,
    resend,
  };
}
