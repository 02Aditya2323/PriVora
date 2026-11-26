import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Check,
  FileSignature,
  Handshake,
  Minus,
  Radar,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from '../brand/Logo';
import { Reveal } from './Reveal';

const USE_CASES = [
  {
    icon: Briefcase,
    kicker: 'Fundraising',
    title: 'A diligence room that cannot over-share.',
    copy: 'One room per round. Counsel joins as a viewer through a capped key. Every deck gets its own encryption key, and the room dies when the round closes.',
    chips: ['Viewer access', '24 h join key', '5-use cap'],
  },
  {
    icon: Handshake,
    kicker: 'Client delivery',
    title: 'Hand off one file without opening the vault.',
    copy: 'Send a single deliverable as a public link with a download cap and an expiry. Recipients need no account; the rest of the room stays invisible.',
    chips: ['Burn after download', 'Password gate', 'No account'],
  },
  {
    icon: Radar,
    kicker: 'Security response',
    title: 'Compartmentalise an incident in minutes.',
    copy: 'Spin up a room for responders, key it, and revoke it the moment the work is done. The live socket closes with the membership.',
    chips: ['Instant eviction', 'Hashed keys', 'Socket limits'],
  },
  {
    icon: FileSignature,
    kicker: 'Finance & legal',
    title: 'Every access leaves a trail.',
    copy: 'Owner, editor and viewer boundaries keep working files scoped. Every download, revocation and failed attempt is written to a redacted audit log.',
    chips: ['RBAC matrix', 'Audit trail', 'Uniform 404'],
  },
];

const COMPARISON = [
  {
    label: 'Encryption at rest',
    typical: 'Provider-managed disk encryption, often optional',
    privora: 'Mandatory per-file AES-256-GCM envelope',
  },
  {
    label: 'Revoking access',
    typical: 'Waits for a token or session to expire',
    privora: 'Socket evicted in the same request',
  },
  {
    label: 'Share links',
    typical: 'Public until someone remembers to remove it',
    privora: 'Expiry, use cap and burn-after-download',
  },
  {
    label: 'Browser tokens',
    typical: 'Often parked in localStorage',
    privora: 'Memory-only JWT, HttpOnly rotating refresh',
  },
  {
    label: 'Unauthorized access',
    typical: '403 confirms the resource exists',
    privora: 'Uniform 404 for every non-member',
  },
  {
    label: 'File type trust',
    typical: 'Extension or client-supplied MIME',
    privora: 'Magic-byte checks and double-extension rejection',
  },
];

export const UseCases: React.FC = () => (
  <section className="section" id="use-cases">
    <div className="container">
      <Reveal className="section-head">
        <span className="eyebrow">Where it fits</span>
        <h2 className="display-2">Built for work that cannot leak.</h2>
        <p className="lede">
          The same four primitives — rooms, roles, keys and expiry — cover the moments where
          ordinary file sharing is too loose.
        </p>
      </Reveal>

      <div className="usecase-grid">
        {USE_CASES.map((useCase, index) => {
          const Icon = useCase.icon;
          return (
            <Reveal className="usecase" delay={((index % 2) + 1) as 1 | 2} key={useCase.title}>
              <div className="usecase-head">
                <span className="usecase-icon">
                  <Icon size={19} />
                </span>
                <span className="usecase-kicker mono">{useCase.kicker}</span>
              </div>
              <h3>{useCase.title}</h3>
              <p>{useCase.copy}</p>
              <div className="usecase-chips">
                {useCase.chips.map((chip) => (
                  <span className="chip" key={chip}>
                    {chip}
                  </span>
                ))}
              </div>
            </Reveal>
          );
        })}
      </div>
    </div>
  </section>
);

export const Comparison: React.FC = () => (
  <section className="section" id="comparison">
    <div className="container">
      <Reveal className="section-head">
        <span className="eyebrow">The difference</span>
        <h2 className="display-2">
          A drive stores files.
          <br />
          A vault enforces terms.
        </h2>
      </Reveal>

      <Reveal className="compare" delay={1}>
        <div className="compare-head">
          <span />
          <span>Typical cloud drive</span>
          <span className="compare-brand">
            <ShieldCheck size={15} /> PriVora
          </span>
        </div>
        {COMPARISON.map((row) => (
          <div className="compare-row" key={row.label}>
            <span className="compare-label">{row.label}</span>
            <span className="compare-cell">
              <Minus size={14} />
              <span>{row.typical}</span>
            </span>
            <span className="compare-cell is-good">
              <Check size={14} />
              <span>{row.privora}</span>
            </span>
          </div>
        ))}
      </Reveal>
    </div>
  </section>
);

export const FinalCta: React.FC = () => (
  <section className="section cta-section" id="start">
    <div className="container">
      <Reveal className="cta-panel grain">
        <div className="cta-grid" aria-hidden="true" />
        <div className="cta-glow" aria-hidden="true" />
        <div className="cta-inner">
          <span className="eyebrow">
            <Sparkles size={13} /> Start in under a minute
          </span>
          <h2 className="display-1">
            Open a room. Invite with a key.
            <br />
            Revoke in milliseconds.
          </h2>
          <p>
            Create a vault identity, open your first encrypted room and upload a file. The
            whole loop — encrypt, share, revoke — is live in the app.
          </p>
          <div className="cta-actions">
            <Link to="/register" className="btn btn-primary btn-lg">
              Create your vault
              <ArrowRight size={17} className="btn-arrow" />
            </Link>
            <Link to="/login" className="btn btn-outline btn-lg">
              Open the app
            </Link>
          </div>
          <div className="cta-meta">
            <span>500 MB vault quota</span>
            <span>·</span>
            <span>25 MB per file</span>
            <span>·</span>
            <span>No card required</span>
          </div>
        </div>
      </Reveal>
    </div>
  </section>
);

export const Footer: React.FC = () => (
  <footer className="landing-footer">
    <div className="container footer-inner">
      <div className="footer-brand">
        <Logo />
        <p>
          Room-based encrypted storage for files that cannot leak. Per-file keys, enforced
          roles, and access that ends with the request.
        </p>
        <div className="footer-stack">
          {['React 18', 'TypeScript', 'Node 20', 'PostgreSQL 16', 'MinIO', 'Socket.IO'].map(
            (tech) => (
              <span className="chip" key={tech}>
                {tech}
              </span>
            )
          )}
        </div>
      </div>

      <nav className="footer-nav" aria-label="Footer">
        <div>
          <h4>Product</h4>
          <a href="#product">Product tour</a>
          <a href="#encryption">Encryption</a>
          <a href="#eviction">Revocation</a>
          <a href="#permissions">Permissions</a>
        </div>
        <div>
          <h4>Engineering</h4>
          <a href="#security">Security layers</a>
          <a href="#architecture">Architecture</a>
          <a href="#comparison">Comparison</a>
          <a href="#use-cases">Use cases</a>
        </div>
        <div>
          <h4>Project</h4>
          <a href="https://github.com/02Aditya2323/PriVora" target="_blank" rel="noreferrer">
            Source <ArrowUpRight size={12} />
          </a>
          <Link to="/login">Sign in</Link>
          <Link to="/register">Create account</Link>
          <span className="footer-license">MIT licensed</span>
        </div>
      </nav>
    </div>

    <div className="container footer-bottom">
      <span>© {new Date().getFullYear()} PriVora. Secure room-based vault.</span>
      <span className="mono">AES-256-GCM · Argon2id · HttpOnly refresh</span>
    </div>
  </footer>
);
