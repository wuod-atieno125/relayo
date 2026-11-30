import '../styles/footer.css';
import logoImage from '../assets/logo.jpeg';

export default function Footer() {
  return (
    <footer className="relayo-footer">
      <a href="/" className="landing-logo">
        <img className="logo-image" src={logoImage} alt="" />
        <span>Relayo</span>
      </a>

      <p>
        © {new Date().getFullYear()} Relayo. Built for meaningful connections.
      </p>

      <div className="footer-links">
        <a href="/login">Login</a>
        <a href="/register">Register</a>
      </div>
    </footer>
  );
}
