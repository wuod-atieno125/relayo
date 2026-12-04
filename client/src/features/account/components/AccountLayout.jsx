import { Link, NavLink, Outlet, useOutletContext } from "react-router-dom";
import "../account.css";

export default function AccountLayout() {
  const accountContext = useOutletContext();

  return (
    <main className="account-page">
      <header className="account-topbar">
        <Link className="account-brand" to="/">
          Relayo
        </Link>
        <Link className="account-back-link" to="/">
          Back to home
        </Link>
      </header>

      <div className="account-shell">
        <aside className="account-sidebar" aria-label="Account navigation">
          <p className="account-kicker">ACCOUNT</p>
          <NavLink end to="/account" className="account-nav-link">
            Profile
          </NavLink>
          <NavLink to="/account/profile/edit" className="account-nav-link">
            Edit profile
          </NavLink>
          <NavLink to="/account/security/password" className="account-nav-link">
            Password & security
          </NavLink>
        </aside>

        <section className="account-content">
          <Outlet context={accountContext} />
        </section>
      </div>
    </main>
  );
}
