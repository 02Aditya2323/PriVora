import React from 'react';
import { Radio, ShieldAlert, Terminal, Zap } from 'lucide-react';
import { Reveal } from './Reveal';

const STEPS = [
  {
    title: 'Owner removes a member',
    detail: 'DELETE /api/rooms/:id/members/:userId',
  },
  {
    title: 'Membership row is deleted',
    detail: 'Every later query joins room_members — access simply stops resolving',
  },
  {
    title: 'Socket leaves the room',
    detail: 'socketsLeave(roomId) + room:access_revoked in the same request',
  },
  {
    title: 'Client wipes local state',
    detail: 'Redirect to /rooms, live file stream closed, cached metadata dropped',
  },
];

export const Eviction: React.FC = () => (
  <section className="section eviction-section" id="eviction">
    <div className="container eviction-grid">
      <Reveal className="eviction-copy">
        <span className="eyebrow">Real-time revocation</span>
        <h2 className="display-2">Access ends with the request. Not with the token.</h2>
        <p className="lede">
          Most systems wait for a short-lived token to expire before a removed member loses
          reach. PriVora evicts the live socket at the moment membership changes, so a revoked
          collaborator cannot keep receiving file events.
        </p>

        <ol className="eviction-steps">
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <span className="step-num">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <strong>{step.title}</strong>
                <code>{step.detail}</code>
              </div>
            </li>
          ))}
        </ol>

        <div className="eviction-proof">
          <Zap size={16} />
          <span>
            Socket flood protection: a per-socket token bucket of 20 events per 10 seconds,
            disconnect after three violations.
          </span>
        </div>
      </Reveal>

      <Reveal className="eviction-visual" delay={2}>
        <div className="terminal-card hairline">
          <div className="terminal-bar">
            <span className="terminal-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="terminal-title mono">
              <Terminal size={12} /> privora-api · live socket
            </span>
            <span className="terminal-status">
              <span className="pulse-dot" /> connected
            </span>
          </div>

          <div className="terminal-body mono">
            <p className="term-line term-d1">
              <span className="term-muted">$</span> DELETE{' '}
              <span className="term-path">/api/rooms/9f2c…/members/bob</span>
            </p>
            <p className="term-line term-d2">
              <span className="term-ok">204 No Content</span>
              <span className="term-comment">request accepted</span>
            </p>
            <p className="term-line term-d3">
              <span className="term-key">▸</span> room_members row removed
              <span className="term-comment">authorization ends here</span>
            </p>
            <p className="term-line term-d4">
              <span className="term-key">▸</span> socketsLeave(
              <span className="term-string">"9f2c…"</span>)
            </p>
            <p className="term-line term-d5">
              <span className="term-key">▸</span> emit{' '}
              <span className="term-string">"room:access_revoked"</span> → bob
            </p>
            <p className="term-line term-d6">
              <span className="term-ok">✓</span> bob redirected to /rooms
              <span className="term-comment">stale stream closed</span>
            </p>
            <p className="term-line term-d7">
              <span className="term-muted">audit_logs</span> ←{' '}
              <span className="term-string">member.removed</span>{' '}
              <span className="term-ok">success</span>
            </p>
          </div>

          <div className="terminal-foot">
            <span>
              <Radio size={12} /> handshake authenticated with the in-memory JWT
            </span>
            <span className="mono">forced disconnect at token exp</span>
          </div>
        </div>

        <div className="revoked-toast">
          <span className="revoked-icon">
            <ShieldAlert size={16} />
          </span>
          <div>
            <strong>Your access to this vault was revoked.</strong>
            <span>Returning to your rooms…</span>
          </div>
        </div>
      </Reveal>
    </div>
  </section>
);
