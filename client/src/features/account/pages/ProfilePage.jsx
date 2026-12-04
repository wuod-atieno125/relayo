import { useState } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useOutletContext,
} from "react-router-dom";
import AccountNotice from "../components/AccountNotice";
import ConfirmDeleteDialog from "../components/ConfirmDeleteDialog";
import useDeleteAccount from "../hooks/useDeleteAccount";

export default function ProfilePage() {
  const { profile, loading, error: loadError } = useOutletContext();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const {
    deleting,
    error: deleteError,
    deleteAccount,
  } = useDeleteAccount();

  const handleDelete = async () => {
    const deleted = await deleteAccount();
    if (deleted) {
      navigate("/login", {
        replace: true,
        state: { message: "Your account has been deleted." },
      });
    }
    return deleted;
  };

  if (loading) {
    return <p className="account-state" role="status">Loading your profile...</p>;
  }

  if (loadError) {
    if (/401|unauthorized|authentication/i.test(loadError)) {
      return <Navigate to="/login" replace state={{ from: "/account" }} />;
    }
    return (
      <div className="account-state account-state-error" role="alert">
        <h1>We could not load your profile</h1>
        <p>{loadError}</p>
        <Link className="account-button account-button-secondary" to="/login">
          Return to sign in
        </Link>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="account-state">
        <h1>Profile unavailable</h1>
        <p>There is no account profile to display.</p>
      </div>
    );
  }

  return (
    <>
      <header className="account-page-heading">
        <p className="account-kicker">YOUR ACCOUNT</p>
        <h1>Profile</h1>
        <p>View and manage your Relayo account details.</p>
      </header>

      {notice && <AccountNotice message={notice} />}
      {location.state?.message && (
        <AccountNotice message={location.state.message} type="success" />
      )}
      {deleteError && <AccountNotice message={deleteError} />}

      <section className="account-card">
        <div className="account-card-heading">
          <div>
            <h2>Personal information</h2>
            <p>Your name and verified sign-in email.</p>
          </div>
          <Link className="account-button account-button-secondary" to="/account/profile/edit">
            Edit profile
          </Link>
        </div>

        <dl className="account-details">
          <div className="account-detail-row">
            <dt>Full name</dt>
            <dd>{profile.fullName || "Name not provided"}</dd>
          </div>
          <div className="account-detail-row">
            <dt>Email address</dt>
            <dd>{profile.email}</dd>
          </div>
          {profile.createdAt && (
            <div className="account-detail-row">
              <dt>Member since</dt>
              <dd>
                {new Intl.DateTimeFormat(undefined, {
                  dateStyle: "long",
                }).format(new Date(profile.createdAt))}
              </dd>
            </div>
          )}
        </dl>
        <p className="account-help">
          Email addresses are read-only here to protect your verified sign-in
          identity.
        </p>
      </section>

      <section className="account-card">
        <div className="account-card-heading">
          <div>
            <h2>Password & security</h2>
            <p>Keep your account credentials up to date.</p>
          </div>
          <Link
            className="account-button account-button-secondary"
            to="/account/security/password"
          >
            Change password
          </Link>
        </div>
      </section>

      <section className="account-card account-danger-card">
        <h2>Delete account</h2>
        <p>
          Deleting your account permanently removes access to your Relayo
          account and associated data. This cannot be undone.
        </p>
        <button
          type="button"
          className="account-button account-button-danger"
          onClick={() => {
            setNotice("");
            setDialogOpen(true);
          }}
        >
          Delete account
        </button>
      </section>

      <ConfirmDeleteDialog
        open={dialogOpen}
        deleting={deleting}
        error={deleteError}
        onClose={() => setDialogOpen(false)}
        onConfirm={handleDelete}
      />
    </>
  );
}
