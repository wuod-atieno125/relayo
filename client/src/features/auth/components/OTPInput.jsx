export default function OTPInput({
  value,
  onChange,
  error,
  disabled = false,
}) {
  const digits = Array.from({ length: 6 }, (_, index) => value[index] || "");

  const updateDigit = (index, digit) => {
    if (digit.length > 1) {
      const pastedDigits = digit.replace(/\D/g, "").slice(0, 6);
      if (pastedDigits) onChange(pastedDigits);
      return;
    }

    if (!/^\d?$/.test(digit)) return;

    const next = digits.slice();
    next[index] = digit;
    onChange(next.join(""));

    if (digit && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleKeyDown = (event, index) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handlePaste = (event) => {
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pasted) return;
    event.preventDefault();
    onChange(pasted);
  };

  return (
    <div className="otp-group">
      {digits.map((digit, index) => (
        <input
          id={`otp-${index}`}
          key={index}
          className="otp-input"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={index === 0 ? 6 : 1}
          value={digit}
          disabled={disabled}
          aria-label={`Verification digit ${index + 1}`}
          aria-invalid={Boolean(error)}
          onChange={(event) => updateDigit(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(event, index)}
          onPaste={handlePaste}
        />
      ))}
      {error && <span className="field-error otp-error">{error}</span>}
    </div>
  );
}
