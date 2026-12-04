import { Link, Navigate, useOutletContext } from "react-router-dom";
import AccountNotice from "../components/AccountNotice";
import PasswordInput from "../../auth/components/PasswordInput";
import useChangePassword from "../hooks/useChangePassword";

export default function ChangePasswordPage() {
  const { profile, loading, error: loadError } = useOutletContext();
  const passwordForm = useChangePassword();

  if (loading) {
    return <p className="account-state" role="status">Loading account...</p>;
  }

  if (loadError) {
    if (/401|unauthorized|authentication/i.test(loadError)) {
      return (
        <Navigate
          to="/login"
          replace
          state={{ from: "/account/security/password" }}
        />
      );
    }
    return <AccountNotice message={loadError} />;
  }

  if (!profile) return <Navigate to="/account" replace />;

  return (
    <>
      <header className="account-page-heading">
        <p className="account-kicker">SECURITY</p>
        <h1>Change password</h1>
        <p>Enter your current password and choose a new one.</p>
      </header>

      {passwordForm.error && <AccountNotice message={passwordForm.error} />}
      {passwordForm.success && (
        <AccountNotice message={passwordForm.success} type="success" />
      )}

      <form className="account-card account-form" onSubmit={passwordForm.submit}>
        <PasswordInput
          label="Current password"
          name="currentPassword"
          value={passwordForm.form.currentPassword}
          onChange={passwordForm.handleChange}
          error={passwordForm.errors.currentPassword}
          autoComplete="current-password"
        />
        <PasswordInput
          label="New password"
          name="newPassword"
          value={passwordForm.form.newPassword}
          onChange={passwordForm.handleChange}
          error={passwordForm.errors.newPassword}
          autoComplete="new-password"
        />
        <PasswordInput
          label="Confirm new password"
          name="confirmPassword"
          value={passwordForm.form.confirmPassword}
          onChange={passwordForm.handleChange}
          error={passwordForm.errors.confirmPassword}
          autoComplete="new-password"
        />
        <p className="account-help">
          Use at least 8 characters with uppercase and lowercase letters and a
          number.
        </p>
        <div className="account-actions">
          <Link
            className="account-button account-button-secondary"
            to="/account"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="account-button account-button-primary"
            disabled={passwordForm.saving}
          >
            {passwordForm.saving ? "Updating..." : "Update password"}
          </button>
        </div>
      </form>
    </>
  );
}
