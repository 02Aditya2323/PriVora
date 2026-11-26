import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Database,
  Globe,
  Minus,
  MonitorSmartphone,
  Server,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Reveal } from './Reveal';

const TIERS = [
  {
    icon: MonitorSmartphone,
    title: 'Client',
    tech: 'React 18 · Vite · TypeScript',
    tag: 'browser',
    items: ['Rooms & vault UI', 'In-memory JWT', 'Single-flight refresh', 'Socket.IO presence'],
  },
  {
    icon: Globe,
    title: 'Edge',
    tech: 'Nginx · TLS · security headers',
    tag: 'gateway',
    items: ['SPA delivery', 'CSP + HSTS', 'Tiered rate limits', 'WSS upgrade'],
  },
  {
    icon: Server,
    title: 'Application',
    tech: 'Node 20 · Express · Zod',
    tag: 'stateless',
    items: ['Argon2id auth', 'RBAC middleware', 'Envelope crypto', 'Join keys & shares', 'Redacted audit'],
  },
  {
    icon: Database,
    title: 'Data',
    tech: 'PostgreSQL 16 · MinIO',
    tag: 'persistence',
    items: ['8 relational tables', 'Wrapped DEKs & IVs', 'Ciphertext objects', 'No payload plaintext'],
  },
];

const PATH = ['HTTPS / WSS', 'JWT verify', 'Zod schema', 'RBAC', 'Service', 'Crypto', 'Postgres · MinIO'];

type Role = 'owner' | 'editor' | 'viewer' | 'outsider';

const ROLES: Array<{ id: Role; label: string; note: string }> = [
  { id: 'owner', label: 'Owner', note: 'Full control of the room and its keys.' },
  { id: 'editor', label: 'Editor', note: 'Can add content, not administer the room.' },
  { id: 'viewer', label: 'Viewer', note: 'Read and download only.' },
  { id: 'outsider', label: 'Non-member', note: 'Cannot confirm the room even exists.' },
];

const ACTIONS: Array<{ label: string; owner: boolean; editor: boolean; viewer: boolean }> = [
  { label: 'View room & file list', owner: true, editor: true, viewer: true },
  { label: 'Download & decrypt', owner: true, editor: true, viewer: true },
  { label: 'Upload files (25 MB)', owner: true, editor: true, viewer: false },
  { label: 'Delete files', owner: true, editor: true, viewer: false },
  { label: 'Create join keys', owner: true, editor: false, viewer: false },
  { label: 'Create public share links', owner: true, editor: true, viewer: false },
  { label: 'Manage members & roles', owner: true, editor: false, viewer: false },
  { label: 'Delete the room', owner: true, editor: false, viewer: false },
];

const allowFor = (action: (typeof ACTIONS)[number], role: Role) =>
  role === 'outsider' ? false : Boolean(action[role]);

const statusFor = (allowed: boolean, role: Role) => {
  if (allowed) return { code: '200', label: 'allowed', tone: 'ok' } as const;
  if (role === 'outsider') return { code: '404', label: 'not found', tone: 'hidden' } as const;
  return { code: '403', label: 'denied', tone: 'denied' } as const;
};

export const Architecture: React.FC = () => {
  const [role, setRole] = useState<Role>('editor');
  const activeRole = ROLES.find((entry) => entry.id === role) ?? ROLES[0];

  return (
    <section className="section" id="architecture">
      <div className="container">
        <Reveal className="section-head">
          <span className="eyebrow">System design</span>
          <h2 className="display-2">A small surface area, on purpose.</h2>
          <p className="lede">
            One request path from browser to ciphertext. No Redis, no message broker, no
            background key server — fewer moving parts to misconfigure.
          </p>
        </Reveal>

        <Reveal className="data-path" delay={1} aria-label="Request pipeline">
          {PATH.map((step, index) => (
            <React.Fragment key={step}>
              <span className="data-path-node mono">{step}</span>
              {index < PATH.length - 1 && <ArrowRight size={13} className="data-path-arrow" />}
            </React.Fragment>
          ))}
        </Reveal>

        <div className="arch-map">
          {TIERS.map((tier, index) => {
            const Icon = tier.icon;
            return (
              <Reveal className="arch-tier" delay={((index % 4) + 1) as 1 | 2 | 3 | 4} key={tier.title}>
                <div className="arch-rail" aria-hidden="true">
                  <span className="arch-num mono">{String(index + 1).padStart(2, '0')}</span>
                  {index < TIERS.length - 1 && (
                    <span className="arch-line">
                      <span className="arch-pulse" />
                    </span>
                  )}
                </div>
                <div className="arch-body">
                  <div className="arch-head">
                    <span className="arch-icon">
                      <Icon size={19} />
                    </span>
                    <div>
                      <h3>{tier.title}</h3>
                      <span>{tier.tech}</span>
                    </div>
                    <span className="arch-tag mono">{tier.tag}</span>
                  </div>
                  <div className="arch-chips">
                    {tier.items.map((item) => (
                      <span className="arch-chip" key={item}>
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="arch-note" delay={2}>
          <ShieldCheck size={17} />
          <span>
            <strong>Four containers, one deployable stack.</strong> Nginx, the API, PostgreSQL
            and MinIO. Presence and rate limits live in memory; state that matters lives in the
            database.
          </span>
        </Reveal>

        {/* RBAC matrix ------------------------------------------------------ */}
        <div className="rbac-layout" id="permissions">
          <Reveal className="rbac-copy">
            <span className="eyebrow">Authorization</span>
            <h3 className="display-3">Roles are checked before the handler runs.</h3>
            <p>
              Pick a role to see what the API will return. There is no client-side trust: the
              token is verified, the membership join is enforced, and the response is uniform
              for anyone outside the room.
            </p>
            <div className="role-pills" role="group" aria-label="Select a role">
              {ROLES.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className={`role-pill ${entry.id === role ? 'is-active' : ''}`}
                  onClick={() => setRole(entry.id)}
                  aria-pressed={entry.id === role}
                >
                  {entry.label}
                </button>
              ))}
            </div>
            <p className="rbac-note">
              <span className="pulse-dot" /> {activeRole.note}
            </p>
          </Reveal>

          <Reveal className="rbac-panel" delay={2}>
            <div className="rbac-panel-head">
              <span className="mono">policy · {activeRole.label.toLowerCase()}</span>
              <span className={`rbac-status ${role === 'outsider' ? 'is-hidden' : 'is-live'}`}>
                {role === 'outsider' ? 'uniform 404' : 'server enforced'}
              </span>
            </div>
            <ul className="rbac-list">
              {ACTIONS.map((action) => {
                const allowed = allowFor(action, role);
                const status = statusFor(allowed, role);
                return (
                  <li key={action.label} className={`rbac-row is-${status.tone}`}>
                    <span className="rbac-mark">
                      {allowed ? <Check size={13} /> : role === 'outsider' ? <Minus size={13} /> : <X size={13} />}
                    </span>
                    <span className="rbac-action">{action.label}</span>
                    <span className="rbac-code mono">{status.code}</span>
                    <span className="rbac-label">{status.label}</span>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
