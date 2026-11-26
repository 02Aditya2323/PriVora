import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';

const VaultCore = React.lazy(() => import('./VaultCore'));

/**
 * Capability index, mirroring the structure of the product. Each entry links to
 * the section that proves the claim, so the hero doubles as navigation.
 */
const CAPABILITIES = [
  {
    label: 'Rooms',
    detail: 'Isolated workspaces with per-room membership.',
    href: '#product',
  },
  {
    label: 'Envelope encryption',
    detail: 'A fresh 256-bit key per file, sealed before storage.',
    href: '#encryption',
  },
  {
    label: 'Roles',
    detail: 'Owner, editor, viewer — checked on the server.',
    href: '#permissions',
  },
  {
    label: 'Join keys',
    detail: '256-bit, hashed, capped and expiring.',
    href: '#product',
  },
  {
    label: 'Revocation',
    detail: 'The live socket leaves with the membership row.',
    href: '#eviction',
  },
  {
    label: 'Audit trail',
    detail: 'Every sensitive action, redacted and append-only.',
    href: '#security',
  },
];

const FACTS = [
  { term: 'Encryption', value: 'AES-256-GCM' },
  { term: 'Access', value: 'Owner · Editor · Viewer' },
  { term: 'Revocation', value: 'Same request' },
];

const TICKER = [
  'AES-256-GCM',
  'Argon2id · 64 MB',
  'SHA-256 join keys',
  'HttpOnly refresh',
  'Uniform 404',
  'Socket eviction',
  '25 MB per file',
  '500 MB vault',
  '79 / 79 tests',
  'React 18 · Node 20',
  'PostgreSQL 16 · MinIO',
];

/**
 * Full-bleed hero: an oversized editorial statement over a live WebGL vault
 * core, with a capability index on the right and an audited-primitives ticker
 * along the bottom edge.
 */
export const Hero: React.FC = () => {
  const heroRef = useRef<HTMLElement | null>(null);
  const [showCore, setShowCore] = useState(false);

  /* Defer three.js until the browser is idle and WebGL2 is available. */
  useEffect(() => {
    const connection = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;

    let webgl2 = false;
    try {
      const probe = document.createElement('canvas');
      webgl2 = Boolean(probe.getContext('webgl2'));
    } catch {
      webgl2 = false;
    }
    if (!webgl2) return;

    let idleId = 0;
    let timeoutId = 0;
    const enable = () => setShowCore(true);
    const host = window as Window & typeof globalThis;

    if (typeof host.requestIdleCallback === 'function') {
      idleId = host.requestIdleCallback(enable, { timeout: 900 });
    } else {
      timeoutId = host.setTimeout(enable, 350);
    }

    return () => {
      if (idleId) host.cancelIdleCallback?.(idleId);
      if (timeoutId) host.clearTimeout(timeoutId);
    };
  }, []);

  /* Scroll parallax + pointer spotlight, both driven by CSS custom properties. */
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const offset = Math.min(window.scrollY, window.innerHeight);
      hero.style.setProperty('--hero-shift', offset.toFixed(1));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });

    const spot = hero.querySelector<HTMLElement>('.hero-spot');
    const onPointer = (event: PointerEvent) => {
      if (!spot) return;
      spot.style.setProperty('--mx', `${event.clientX}px`);
      spot.style.setProperty('--my', `${event.clientY}px`);
    };
    if (spot) window.addEventListener('pointermove', onPointer, { passive: true });

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
    };
  }, []);

  return (
    <section className="hero" aria-labelledby="hero-title" ref={heroRef}>
      <div className="hero-ambience" aria-hidden="true">
        <div className="hero-grid" />
        <div className="hero-aurora" />
        <div className="hero-canvas-wrap">
          {showCore && (
            <Suspense fallback={null}>
              <VaultCore />
            </Suspense>
          )}
        </div>
        <div className="hero-canvas-fade" />
        <div className="hero-spot" />
        <div className="hero-vignette" />
      </div>

      <div className="hero-shell">
        <div className="hero-copy">
          <p className="hero-kicker mono">
            <span className="hero-kicker-dot" />
            <span>Room-based encrypted storage</span>
            <span className="hero-kicker-sep" aria-hidden="true" />
            <span className="hero-kicker-alt">AES-256-GCM</span>
          </p>

          <h1 id="hero-title" className="hero-title">
            <span className="hero-line">
              <span>Secure rooms.</span>
            </span>
            <span className="hero-line">
              <span>Sealed files.</span>
            </span>
            <span className="hero-line">
              <span className="grad-text grad-a">Revocable</span>
            </span>
            <span className="hero-line">
              <span className="grad-text grad-b">access.</span>
            </span>
          </h1>

          <p className="hero-sub">
            One vault for every project that cannot leak. Files are sealed with their own
            256-bit key before they reach storage, roles are enforced on the server, and
            removing someone closes their live session in the same request.
          </p>

          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary btn-lg">
              Create your vault
              <ArrowRight size={17} className="btn-arrow" />
            </Link>
            <a href="#product" className="btn btn-outline btn-lg">
              Tour the product
            </a>
          </div>

          <dl className="hero-facts">
            {FACTS.map((fact) => (
              <div className="hero-fact" key={fact.term}>
                <dt className="mono">{fact.term}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <nav className="hero-index" aria-label="Platform capabilities">
          <div className="hero-index-head">
            <span className="mono">Capabilities</span>
            <span className="hero-index-mark" aria-hidden="true">
              +
            </span>
          </div>
          <ol className="hero-index-list">
            {CAPABILITIES.map((item, index) => (
              <li key={item.label}>
                <a href={item.href}>
                  <span className="hero-index-num mono">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="hero-index-body">
                    <strong>{item.label}</strong>
                    <em>{item.detail}</em>
                  </span>
                  <ArrowUpRight size={14} className="hero-index-arrow" />
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <div className="hero-ticker">
        <span className="hero-ticker-label mono">
          <ShieldCheck size={13} />
          Audited primitives
        </span>
        <div className="hero-ticker-track">
          <div className="hero-ticker-inner">
            {[0, 1].map((copy) => (
              <React.Fragment key={copy}>
                {TICKER.map((item) => (
                  <span className="hero-ticker-item" key={`${copy}-${item}`}>
                    {item}
                  </span>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
