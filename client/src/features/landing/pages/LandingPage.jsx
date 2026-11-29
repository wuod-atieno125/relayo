

import '../../../styles/landing-page.css';
import logoImage from '../../../assets/logo.jpeg';
import { MessageCircle, Send, Sparkles, Zap } from 'lucide-react';

function LandingPage() {
  return (
    <main className="landing-page">

      {/* Navigation */}
      <header className="landing-header">
        <a href="/" className="landing-logo">
          <img className="logo-image" src={logoImage} alt="" />
          <span>Relayo</span>
        </a>

        <nav className="landing-nav">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </nav>

        <div className="header-actions">
          <a href="/login" className="login-link">
            Log in
          </a>

          <a href="/register" className="nav-cta">
            Get started
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section" id="home">
        <div className="hero-content">

          <span className="hero-label">
            SIMPLE. PERSONAL. REAL-TIME.
          </span>

          <h1>
            Conversations that
            <span> bring people closer.</span>
          </h1>

          <p>
            Connect, communicate and share moments through
            simple, real-time messaging. Relayo makes staying
            in touch feel effortless.
          </p>

          <div className="hero-actions">
            <a href="/register" className="primary-button">
              Start chatting
              <span>→</span>
            </a>

            <a href="/login" className="secondary-button">
              Sign in
            </a>
          </div>

          <div className="hero-note">
            <span className="status-dot"></span>
            A simpler way to stay connected.
          </div>
        </div>

        {/* Chat Preview */}
        <div className="hero-visual">
          <div className="chat-window">

            <div className="chat-header">
              <div className="chat-avatar">O</div>

              <div className="chat-user">
                <strong>Oscar Wafula</strong>
                <span>Online</span>
              </div>

              <span className="chat-menu" aria-label="More options">⋮</span>
            </div>

            <div className="chat-body">
              <span className="chat-date">TODAY</span>

              <div className="message received">
                Hey! How have you been?
                <small>10:42 AM</small>
              </div>

              <div className="message sent">
                I've been great! Good to hear from you.
                <small>10:43 AM</small>
              </div>

              <div className="message received">
                We should catch up sometime!
                <small>10:44 AM</small>
              </div>

              <div className="message sent">
                Absolutely. Looking forward to it!
                <small>10:45 AM</small>
              </div>
            </div>

            <div className="chat-input">
              <span>Type a message...</span>
              <button type="button" aria-label="Send message">
                <Send aria-hidden="true" />
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section" id="features">

        <div className="section-heading">
          <span>WHAT MAKES RELAYO DIFFERENT</span>

          <h2>
            Everything you need.
            <br />
            Nothing you don't.
          </h2>

          <p>
            A focused messaging experience designed around
            meaningful one-to-one conversations.
          </p>
        </div>

        <div className="features-grid">

          <article className="feature-card">
            <div className="feature-icon">
              <Zap aria-hidden="true" />
            </div>
            <h3>Real-time messaging</h3>
            <p>
              Exchange messages instantly and enjoy
              conversations without unnecessary delays.
            </p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">
              <MessageCircle aria-hidden="true" />
            </div>
            <h3>Personal conversations</h3>
            <p>
              Connect directly with other people through
              simple one-to-one conversations.
            </p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">
              <Sparkles aria-hidden="true" />
            </div>
            <h3>Simple experience</h3>
            <p>
              Enjoy a clean, intuitive interface that keeps
              your attention on the conversation.
            </p>
          </article>

        </div>
      </section>

      {/* About Section */}
      <section className="about-section" id="about">
        <div>
          <span className="about-label">ABOUT RELAYO</span>

          <h2>
            Communication should
            <span> feel natural.</span>
          </h2>
        </div>

        <p>
          Relayo is built around one simple idea:
          making personal communication easier.
          No unnecessary complexity. Just people
          connecting through conversations.
        </p>
      </section>

      {/* Call to Action */}
      <section className="cta-section">
        <h2>Ready to start a conversation?</h2>

        <p>
          Join Relayo and make your next connection.
        </p>

        <a href="/register" className="primary-button">
          Create your account →
        </a>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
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

export default LandingPage;
