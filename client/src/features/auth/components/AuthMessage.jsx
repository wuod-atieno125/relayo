import { useEffect, useState } from "react";

export default function AuthMessage({ message }) {
  const [phase, setPhase] = useState("visible");

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setPhase("fading"), 2700);
    const removeTimer = window.setTimeout(() => setPhase("hidden"), 3000);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, [message]);

  if (!message || phase === "hidden") return null;

  return (
    <div
      className={`auth-alert${phase === "fading" ? " is-fading" : ""}`}
      role="alert"
      aria-live="assertive"
    >
      {message}
    </div>
  );
}
