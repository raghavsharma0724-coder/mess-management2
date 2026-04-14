import { Link } from 'react-router-dom';
import './Home.css';

export default function Home() {
  return (
    <div className="home">
      {/* NAVBAR */}
      <nav className="home-nav">
        <div className="home-nav-logo">
          <span className="logo-icon">🍽️</span>
          <span>MessHub</span>
        </div>
        <div className="home-nav-links">
          <Link to="/login"  className="btn btn-ghost">Log In</Link>
          <Link to="/signup" className="btn btn-primary">Get Started</Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="hero-badge">🎓 Built for Students</div>
        <h1 className="hero-title">
          Your Mess.<br />
          <span className="hero-accent">Managed Beautifully.</span>
        </h1>
        <p className="hero-subtitle">
          View menus, track attendance, manage payments, and share feedback — all in one clean, simple place.
        </p>
        <div className="hero-actions">
          <Link to="/signup" className="btn btn-primary btn-lg">Get Started Free</Link>
          <Link to="/login"  className="btn btn-secondary btn-lg">Sign In</Link>
        </div>
      </section>

      {/* FEATURES */}
      <section className="features">
        <div className="features-header">
          <h2>Everything you need</h2>
          <p>A complete mess management experience for students and administrators.</p>
        </div>
        <div className="features-grid">
          {[
            { icon: '🍽️', title: 'Weekly Menu',      desc: 'View today\'s meals and the full weekly vegetarian menu at a glance.' },
            { icon: '✅', title: 'Mark Attendance',   desc: 'Quickly mark your meal attendance for breakfast, lunch, or dinner.' },
            { icon: '💳', title: 'Track Payments',    desc: 'See your monthly dues, payment status, and full payment history.' },
            { icon: '⭐', title: 'Submit Feedback',   desc: 'Rate your meals and help admins improve the mess experience.' },
            { icon: '👥', title: 'User Management',   desc: 'Admins can add, edit or disable student accounts easily.' },
            { icon: '📊', title: 'Admin Reports',     desc: 'Get insights on attendance, revenue, and feedback ratings.' },
          ].map(({ icon, title, desc }) => (
            <div key={title} className="feature-card">
              <div className="feature-icon">{icon}</div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="cta">
        <h2>Ready to get started?</h2>
        <p>Join hundreds of students already using MessHub.</p>
        <Link to="/signup" className="btn btn-primary btn-lg">Create Free Account</Link>
      </section>

      {/* FOOTER */}
      <footer className="home-footer">
        <span>© 2026 MessHub — Mess Management System</span>
      </footer>
    </div>
  );
}
