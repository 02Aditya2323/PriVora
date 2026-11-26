import React from 'react';
import {
  EyeOff,
  FileCheck2,
  Fingerprint,
  KeyRound,
  Link2,
  LockKeyhole,
  ScrollText,
  Ticket,
  Zap,
} from 'lucide-react';
import { Reveal } from './Reveal';

const PILLARS = [
  {
    icon: KeyRound,
    title: 'Argon2id + lockout',
    copy: '64 MB, 3 passes, 4 lanes. Unknown accounts still pay a dummy hash, and five failures lock the account for 15 minutes.',
    tag: 'auth',
  },
  {
    icon: Fingerprint,
    title: 'Memory-only sessions',
    copy: 'The access token never touches localStorage. The refresh token is HttpOnly, SameSite=Strict, single-use and family-revoked on replay.',
    tag: 'session',
  },
  {
    icon: EyeOff,
    title: 'Uniform 404',
    copy: 'Non-members cannot tell whether a room exists. Access checks return the same not-found response as a missing UUID.',
    tag: 'authorization',
  },
  {
    icon: Ticket,
    title: 'Hashed join keys',
    copy: '256-bit CSPRNG keys, stored only as SHA-256. Usage counts increment atomically so concurrent joins cannot overrun the cap.',
    tag: 'invites',
  },
  {
    icon: FileCheck2,
    title: 'Upload gauntlet',
    copy: '25 MB cap, filename sanitisation, double-extension rejection, magic-byte sniffing and a per-user 500 MB quota.',
    tag: 'files',
  },
  {
    icon: LockKeyhole,
    title: 'Envelope encryption',
    copy: 'Each file gets its own 256-bit DEK, sealed with AES-256-GCM. The DEK is wrapped by a root key and zeroised after use.',
    tag: 'crypto',
  },
  {
    icon: Link2,
    title: 'Atomic share limits',
    copy: 'Expiry, download caps and burn-after-download are enforced in one conditional SQL update — no race to redeem the last copy.',
    tag: 'sharing',
  },
  {
    icon: Zap,
    title: 'Socket hardening',
    copy: 'Handshake JWT, per-socket event budgets, forced disconnect at token expiry and instant room eviction.',
    tag: 'realtime',
  },
  {
    icon: ScrollText,
    title: 'Redacted audit trail',
    copy: 'Every sensitive action is written asynchronously. Secrets are recursively stripped before the row is inserted.',
    tag: 'forensics',
  },
];

export const SecurityGrid: React.FC = () => (
  <section className="section" id="security">
    <div className="container">
      <Reveal className="section-head">
        <span className="eyebrow">Defense in depth</span>
        <h2 className="display-2">Nine layers, one vault boundary.</h2>
        <p className="lede">
          Security is not a feature flag here. Each layer below is implemented in the request
          path and covered by the project&apos;s automated test suite.
        </p>
      </Reveal>

      <div className="pillar-grid">
        {PILLARS.map((pillar, index) => {
          const Icon = pillar.icon;
          return (
            <Reveal className="pillar" delay={((index % 3) + 1) as 1 | 2 | 3} key={pillar.title}>
              <div className="pillar-top">
                <span className="pillar-icon">
                  <Icon size={19} />
                </span>
                <span className="pillar-index mono">{String(index + 1).padStart(2, '0')}</span>
              </div>
              <h3>{pillar.title}</h3>
              <p>{pillar.copy}</p>
              <span className="pillar-tag mono">{pillar.tag}</span>
            </Reveal>
          );
        })}
      </div>

      <Reveal className="suite-strip" delay={2}>
        <div>
          <strong>79 / 79</strong>
          <span>automated tests passing</span>
        </div>
        <div>
          <strong>11</strong>
          <span>security suites</span>
        </div>
        <div>
          <strong>0</strong>
          <span>plaintext bytes at rest</span>
        </div>
        <div>
          <strong>100%</strong>
          <span>RBAC matrix covered</span>
        </div>
      </Reveal>
    </div>
  </section>
);
