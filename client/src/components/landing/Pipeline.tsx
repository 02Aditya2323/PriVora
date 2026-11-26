import React from 'react';
import {
  ArrowRight,
  Database,
  Eraser,
  FileUp,
  GitBranch,
  HardDrive,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
  Fingerprint,
  Gauge,
} from 'lucide-react';
import { Reveal } from './Reveal';

const STEPS = [
  {
    icon: FileUp,
    title: 'Bytes arrive',
    detail: 'plaintext stream · 25 MB cap',
  },
  {
    icon: KeyRound,
    title: 'Fresh key',
    detail: 'DEK · crypto.randomBytes(32)',
  },
  {
    icon: LockKeyhole,
    title: 'Sealed in flight',
    detail: 'AES-256-GCM · 96-bit IV · 128-bit tag',
  },
  {
    icon: GitBranch,
    title: 'Split write',
    detail: 'key material → Postgres · bytes → MinIO',
  },
  {
    icon: Eraser,
    title: 'Key zeroised',
    detail: 'dek.fill(0) · no plaintext on disk',
  },
];

const FIELDS = ['encrypted_dek', 'dek_iv', 'file_iv', 'auth_tag', 'sha256'];

export const EncryptionPipeline: React.FC = () => (
  <section className="section" id="encryption">
    <div className="container">
      <Reveal className="section-head section-head-wide">
        <span className="eyebrow">Envelope encryption</span>
        <h2 className="display-2">
          Encryption happens in the request,
          <br className="hide-sm" /> not after it.
        </h2>
        <p className="lede">
          PriVora does not bolt encryption onto a bucket. The upload stream passes through a
          per-file key, is sealed with AES-256-GCM, and is written out already encrypted.
          Storage alone can never reconstruct the file.
        </p>
      </Reveal>

      <Reveal className="pipe-wrap" delay={1}>
        <div className="pipe">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <React.Fragment key={step.title}>
                <div className="pipe-node">
                  <span className="pipe-index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="pipe-icon">
                    <Icon size={18} />
                  </span>
                  <strong>{step.title}</strong>
                  <code>{step.detail}</code>
                </div>
                {index < STEPS.length - 1 && (
                  <span className="pipe-link" aria-hidden="true">
                    <span className="pipe-pulse" />
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </Reveal>

      <div className="storage-split">
        <Reveal className="storage-card" delay={1}>
          <div className="storage-head">
            <span className="storage-icon">
              <Database size={18} />
            </span>
            <div>
              <strong>PostgreSQL</strong>
              <span>key material &amp; metadata</span>
            </div>
            <span className="chip">wrapped</span>
          </div>
          <div className="field-chips">
            {FIELDS.map((field) => (
              <code key={field} className="field-chip">
                {field}
              </code>
            ))}
          </div>
          <p>
            The DEK is wrapped by the root key before it is stored. A database dump exposes
            no usable file key.
          </p>
        </Reveal>

        <Reveal className="storage-card" delay={2}>
          <div className="storage-head">
            <span className="storage-icon alt">
              <HardDrive size={18} />
            </span>
            <div>
              <strong>MinIO object store</strong>
              <span>opaque ciphertext only</span>
            </div>
            <span className="chip">sealed</span>
          </div>
          <div className="field-chips">
            <code className="field-chip">files/&lt;uuid&gt;</code>
            <code className="field-chip">AES-256-GCM</code>
            <code className="field-chip">no filename</code>
          </div>
          <p>
            Storage keys are random UUIDs, never user filenames. Reading the bucket yields
            ciphertext and nothing else.
          </p>
        </Reveal>

        <Reveal className="storage-side" delay={3}>
          <div className="mini-proof">
            <Fingerprint size={18} />
            <div>
              <strong>Constant-time auth</strong>
              <span>Argon2id (64 MB · t=3 · p=4) with a dummy verify for unknown users.</span>
            </div>
          </div>
          <div className="mini-proof">
            <Gauge size={18} />
            <div>
              <strong>Bounded by design</strong>
              <span>25 MB per file, 500 MB per user, one upload stream at a time.</span>
            </div>
          </div>
          <div className="mini-proof">
            <ShieldCheck size={18} />
            <div>
              <strong>Integrity checked</strong>
              <span>The 128-bit GCM tag fails downloads that were tampered with in storage.</span>
            </div>
          </div>
        </Reveal>
      </div>

      <Reveal className="pipeline-caption" delay={2}>
        <span className="mono">upload → encrypt → persist</span>
        <ArrowRight size={14} />
        <span className="mono">download → decrypt → stream</span>
        <span className="pipeline-note">
          Neither store alone can decrypt a single file.
        </span>
      </Reveal>
    </div>
  </section>
);
