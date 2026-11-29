

import "../../../styles/auth.css";
import logoImage from '../../../assets/logo.jpeg';

export default function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}) {
  return (
    <main className="auth-page">

      <section className="auth-card">
            <div className="logo">
                <img className="logo-image" src={logoImage} alt="" />
              </div>
        <header className="auth-header">
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </header>

        {children}

        {footer && (
          <div className="auth-footer">{footer}</div>
        )}
      </section>

      <footer className="auth-footer2 ">
        <a href="/" className="landing-logo">
                  <img className="logo-image" src={logoImage} alt="" />
                  <span>Relayo</span>
                </a>
        
                <p>
                  © {new Date().getFullYear()} Relayo.
                  Built for meaningful connections.
                </p>
        
                <div className="footer-links">
                  <a href="/login">Login</a>
                  <a href="/register">Register</a>
                </div>
      </footer>
    </main>
  );
}
