

import "../../../styles/auth.css";
import logoImage from '../../../assets/logo.jpeg';
import Footer from '../../../components/Footer.jsx';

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

      <Footer />
    </main>
  );
}
