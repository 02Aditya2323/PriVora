import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Database,
  Fingerprint,
  Menu,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from '../context/ThemeContext';
import { Logo } from '../components/brand/Logo';
import { Reveal } from '../components/landing/Reveal';
import { Hero } from '../components/landing/Hero';
import { ProductTour } from '../components/landing/ProductTour';
import { EncryptionPipeline } from '../components/landing/Pipeline';
import { Eviction } from '../components/landing/Eviction';
import { SecurityGrid } from '../components/landing/SecurityGrid';
import { Architecture } from '../components/landing/Architecture';
import {
  Comparison,
  FinalCta,
  Footer,
  UseCases,
} from '../components/landing/Closing';
import '../styles/landing.css';

/**
 * Invite links historically look like `/?joinKey=…`. Forward them into the
 * authentication flow so the key survives the sign-in round trip.
 */
const JoinKeyRedirect: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const key = params.get('joinKey') || params.get('key');
    if (key) {
      navigate(`/login?joinKey=${encodeURIComponent(key)}`, { replace: true });
    }
  }, [location.search, navigate]);

  return null;
};

const NAV_LINKS = [
  { href: '#product', label: 'Product' },
  { href: '#encryption', label: 'Encryption' },
  { href: '#security', label: 'Security' },
  { href: '#architecture', label: 'Architecture' },
];

const PROBLEMS = [
  {
    icon: Database,
    risk: 'Storage is not a boundary',
    title: 'A bucket read should not be a data breach.',
    copy: 'Provider disk encryption does not stop a leaked credential from reading objects. PriVora seals each file with its own key before it reaches the bucket.',
    answer: 'Per-file AES-256-GCM',
  },
  {
    icon: Fingerprint,
    risk: 'Sessions outlive common sense',
    title: 'One XSS should not hand over the account.',
    copy: 'Tokens parked in localStorage are readable by any injected script. PriVora keeps the access token in memory and rotates an HttpOnly refresh cookie on every use.',
    answer: 'Memory-only JWT',
  },
  {
    icon: Zap,
    risk: 'Revocation is not immediate',
    title: 'Removed access should stop at the request.',
    copy: 'Waiting for a token to expire leaves a live socket streaming events to someone who was just removed. PriVora evicts the socket when membership changes.',
    answer: 'Instant socket eviction',
  },
];

const Nav: React.FC = () => {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`landing-nav ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container nav-inner">
        <Link to="/" className="nav-brand" aria-label="PriVora home" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        <nav className="nav-links" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <ThemeToggle compact />
          {user ? (
            <Link to="/app/rooms" className="btn btn-primary btn-sm nav-cta">
              Open vault <ArrowRight size={14} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm nav-signin">
                Sign in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm nav-cta">
                Get started
              </Link>
            </>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-icon nav-burger"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="mobile-nav" id="mobile-nav">
          <nav aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
                {link.label}
                <ArrowRight size={14} />
              </a>
            ))}
            {!user && (
              <Link to="/login" onClick={() => setOpen(false)}>
                Sign in <ArrowRight size={14} />
              </Link>
            )}
            <Link
              to={user ? '/app/rooms' : '/register'}
              className="btn btn-primary mobile-nav-cta"
              onClick={() => setOpen(false)}
            >
              {user ? 'Open vault' : 'Create your vault'}
              <ArrowRight size={15} />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};

const Problem: React.FC = () => (
  <section className="section problem-section" id="why">
    <div className="container">
      <Reveal className="section-head section-head-wide">
        <span className="eyebrow">Why a vault, not a folder</span>
        <h2 className="display-2">
          Ordinary file sharing asks you to trust the storage layer.
        </h2>
        <p className="lede">
          Three failure modes show up in almost every &ldquo;secure&rdquo; drive. PriVora treats
          each one as a design constraint, not a disclaimer.
        </p>
      </Reveal>

      <div className="problem-grid">
        {PROBLEMS.map((problem, index) => {
          const Icon = problem.icon;
          return (
            <Reveal className="problem-card" delay={((index % 3) + 1) as 1 | 2 | 3} key={problem.title}>
              <div className="problem-top">
                <span className="problem-icon">
                  <Icon size={19} />
                </span>
                <span className="problem-risk mono">{problem.risk}</span>
              </div>
              <h3>{problem.title}</h3>
              <p>{problem.copy}</p>
              <div className="problem-answer">
                <ArrowRight size={14} />
                <span>{problem.answer}</span>
              </div>
            </Reveal>
          );
        })}
      </div>

      <Reveal className="problem-bridge" delay={2}>
        <span className="mono">the fix is architectural, not a settings toggle</span>
        <a href="#product">
          See how the pieces fit <ArrowUpRight size={14} />
        </a>
      </Reveal>
    </div>
  </section>
);

export const LandingPage: React.FC = () => (
  <div className="landing grain">
    <JoinKeyRedirect />
    <a className="skip-link" href="#main">
      Skip to content
    </a>
    <Nav />
    <main id="main">
      <Hero />
      <Problem />
      <ProductTour />
      <EncryptionPipeline />
      <Eviction />
      <SecurityGrid />
      <Architecture />
      <UseCases />
      <Comparison />
      <FinalCta />
    </main>
    <Footer />
  </div>
);

export default LandingPage;
