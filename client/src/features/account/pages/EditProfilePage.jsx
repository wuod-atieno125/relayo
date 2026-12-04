import {
  Link,
  Navigate,
  useNavigate,
  useOutletContext,
} from "react-router-dom";
import AccountNotice from "../components/AccountNotice";
import useEditProfile from "../hooks/useEditProfile";

export default function EditProfilePage() {
  const { profile, loading, error: loadError, setProfile } = useOutletContext();
  const navigate = useNavigate();

  if (loading) {
    return <p className="account-state" role="status">Loading profile...</p>;
  }

  if (loadError) {
    if (/401|unauthorized|authentication/i.test(loadError)) {
      return (
        <Navigate
          to="/login"
          replace
          state={{ from: "/account/profile/edit" }}
        />
      );
    }
    return <AccountNotice message={loadError} />;
  }

  if (!profile) return <Navigate to="/account" replace />;

  return (
    <EditProfileForm
      profile={profile}
      onSaved={(updatedProfile) => {
        setProfile(updatedProfile);
        navigate("/account", {
          replace: true,
          state: { message: "Your profile was updated." },
        });
      }}
    />
  );
}

function EditProfileForm({ profile, onSaved }) {
  const editor = useEditProfile(profile, onSaved);

  const handleSubmit = async (event) => {
    await editor.submit(event);
  };

  return (
    <>
      <header className="account-page-heading">
        <p className="account-kicker">PROFILE</p>
        <h1>Edit profile</h1>
        <p>Update your personal information.</p>
      </header>
      {editor.error && <AccountNotice message={editor.error} />}
      {editor.saved && (
        <AccountNotice message="Profile updated successfully." type="success" />
      )}

      <form className="account-card account-form" onSubmit={handleSubmit}>
        <div className="account-field">
          <label className="account-label" htmlFor="fullName">Full name</label>
          <input
            id="fullName"
            className="account-input"
            name="fullName"
            value={editor.fullName}
            onChange={(event) => {
              editor.setFullName(event.target.value);
            }}
            minLength={2}
            maxLength={100}
            autoComplete="name"
            aria-invalid={Boolean(editor.fieldError)}
            required
          />
          {editor.fieldError && (
            <span className="account-field-error">{editor.fieldError}</span>
          )}
        </div>

        <div className="account-field">
          <label className="account-label" htmlFor="email">Email address</label>
          <input
            id="email"
            className="account-input"
            value={profile.email}
            readOnly
            aria-describedby="email-help"
          />
          <p id="email-help" className="account-help">
            Your verified email cannot be changed here.
          </p>
        </div>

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
            disabled={editor.saving}
          >
            {editor.saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </>
  );
}
