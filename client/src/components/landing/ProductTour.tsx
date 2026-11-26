import React, { useState } from 'react';
import {
  FolderLock,
  HardDrive,
  Key,
  Link2,
  Lock,
  Check,
  Copy,
  Download,
  Users,
  Plus,
  ArrowRight,
  ArrowLeft,
  FileText,
  ShieldCheck,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import { LogoMark } from '../brand/Logo';
import { Reveal } from './Reveal';

type TabId = 'rooms' | 'vault' | 'keys' | 'share';

const TABS: Array<{
  id: TabId;
  icon: React.ElementType;
  label: string;
  title: string;
  description: string;
  points: string[];
}> = [
  {
    id: 'rooms',
    icon: FolderLock,
    label: 'Rooms',
    title: 'One room per project. One role per person.',
    description:
      'Every workspace is isolated. Owners invite, editors upload, viewers download — and every request is re-authorised against room membership before a byte moves.',
    points: [
      'Owner, editor and viewer roles enforced on the server',
      'Members added by username or email, removed instantly',
      'Non-members receive a uniform 404, never a 403',
    ],
  },
  {
    id: 'vault',
    icon: HardDrive,
    label: 'Vault files',
    title: 'Files are sealed before they reach storage.',
    description:
      'Uploads stream through an encryptor. The API inspects magic bytes, generates a per-file key, encrypts as bytes arrive and writes only ciphertext to object storage.',
    points: [
      '25 MB streaming cap with magic-byte type checks',
      'Unique 256-bit key per file, wrapped by a root key',
      'Uploads and deletions propagate live to every member',
    ],
  },
  {
    id: 'keys',
    icon: Key,
    label: 'Join keys',
    title: 'Invite with a 256-bit key, not a shared password.',
    description:
      'The server stores only the SHA-256 hash of each join key. Set a role, an expiry and a use cap; add an Argon2id password when a link might travel too far.',
    points: [
      'Plaintext key shown once, never recoverable',
      'Atomic use counting stops race-condition over-joining',
      'One click to revoke every outstanding key',
    ],
  },
  {
    id: 'share',
    icon: Link2,
    label: 'Public share',
    title: 'Send one file, not your whole vault.',
    description:
      'A public share link unlocks exactly one file. Recipients need no account — just the link, and the password if you set one. Limits are enforced atomically in the database.',
    points: [
      'Expiry windows from five minutes to seven days',
      'Burn-after-download with a hard download cap',
      'Uniform "link unavailable" for every failure mode',
    ],
  },
];

const RoomCard: React.FC<{
  name: string;
  role: 'owner' | 'editor' | 'viewer';
  date: string;
  people: number;
}> = ({ name, role, date, people }) => (
  <div className="mock-room-card">
    <div className="mock-room-top">
      <span className={`badge badge-${role}`}>{role}</span>
      <span className="mock-muted">{date}</span>
    </div>
    <strong>{name}</strong>
    <div className="mock-room-foot">
      <span className="mock-muted">
        <Users size={12} /> {people} members
      </span>
      <span className="mock-link">
        Open room <ArrowRight size={12} />
      </span>
    </div>
  </div>
);

const FileRow: React.FC<{
  name: string;
  meta: string;
  type: string;
}> = ({ name, meta, type }) => (
  <div className="mock-file-row">
    <span className="mock-file-icon">
      <FileText size={16} />
    </span>
    <div className="mock-file-copy">
      <strong>{name}</strong>
      <span className="mock-muted">{meta}</span>
    </div>
    <span className="mock-file-actions">
      <span className="mock-icon-btn" title="Download">
        <Download size={13} />
      </span>
      <span className="mock-icon-btn" title="Share">
        <Link2 size={13} />
      </span>
    </span>
    <span className="mock-muted mock-file-type">{type}</span>
  </div>
);

const RoomsScreen: React.FC = () => (
  <>
    <div className="mock-appbar">
      <span className="mock-brand">
        <LogoMark size={20} /> PriVora
      </span>
      <span className="mock-appbar-actions">
        <span className="mock-btn ghost">Join with key</span>
        <span className="mock-btn primary">
          <Plus size={11} /> New room
        </span>
      </span>
    </div>
    <div className="mock-page-head">
      <div>
        <h4>Your secure rooms</h4>
        <p>Isolated spaces with cryptographic join keys and role-based permissions.</p>
      </div>
      <span className="mock-presence">
        <span className="pulse-dot" /> 2 online
      </span>
    </div>
    <div className="mock-room-grid">
      <RoomCard name="Series A diligence" role="owner" date="Mar 14" people={4} />
      <RoomCard name="Q4 product launch" role="editor" date="Mar 11" people={7} />
      <RoomCard name="Client — Northwind" role="viewer" date="Mar 08" people={2} />
    </div>
    <div className="mock-activity">
      <span className="mock-list-head">Recent activity</span>
      <div className="mock-activity-row">
        <span className="pulse-dot" />
        <span>
          alice uploaded <strong>board-deck-v7.pdf</strong>
        </span>
        <span className="mock-muted">2 min</span>
      </div>
      <div className="mock-activity-row">
        <span className="pulse-dot alt" />
        <span>
          bob joined <strong>Q4 product launch</strong> as editor
        </span>
        <span className="mock-muted">1 hr</span>
      </div>
    </div>
    <div className="mock-footnote">
      <ShieldCheck size={12} />
      Session token held in memory · refresh cookie is HttpOnly
    </div>
  </>
);

const VaultScreen: React.FC = () => (
  <>
    <div className="mock-appbar">
      <span className="mock-back">
        <ArrowLeft size={12} /> All rooms
      </span>
      <span className="mock-sync">
        <span className="pulse-dot" /> Live sync
      </span>
    </div>
    <div className="mock-room-banner">
      <div>
        <div className="mock-room-title">
          <h4>Series A diligence</h4>
          <span className="badge badge-owner">owner</span>
        </div>
        <span className="mock-muted mono">room · 9f2c…4ab1</span>
      </div>
      <span className="mock-appbar-actions">
        <span className="mock-btn ghost">
          <Key size={11} /> Join key
        </span>
        <span className="mock-btn primary">
          <Plus size={11} /> Upload
        </span>
      </span>
    </div>
    <div className="mock-vault-grid">
      <div className="mock-file-list">
        <div className="mock-list-head">
          <span>Vault files (4)</span>
          <span className="mock-muted">Encrypted at rest</span>
        </div>
        <FileRow
          name="board-deck-v7.pdf"
          meta="14.2 MB · alice · 2 min ago"
          type="PDF"
        />
        <FileRow
          name="financial-model.xlsx"
          meta="3.8 MB · bob · 1 hr ago"
          type="XLSX"
        />
        <FileRow
          name="cap-table-mar.xlsx"
          meta="812 KB · alice · 3 hr ago"
          type="XLSX"
        />
        <FileRow
          name="security-review.md"
          meta="42 KB · alice · yesterday"
          type="MD"
        />
      </div>
      <aside className="mock-side-panel">
        <span className="mock-panel-label">Live in room</span>
        <span className="mock-person">
          <span className="pulse-dot" /> alice <em>(you)</em>
        </span>
        <span className="mock-person">
          <span className="pulse-dot" /> bob
        </span>
        <span className="mock-panel-label mock-panel-label-spaced">Members</span>
        <span className="mock-person">
          carol <span className="badge badge-viewer">viewer</span>
        </span>
        <span className="mock-person">
          dev <span className="badge badge-editor">editor</span>
        </span>
      </aside>
    </div>
  </>
);

const KeysScreen: React.FC = () => (
  <div className="mock-modal-stage">
    <div className="mock-dim" aria-hidden="true">
      <div className="mock-dim-bar" />
      <div className="mock-dim-bar short" />
      <div className="mock-dim-bar" />
      <div className="mock-dim-bar short" />
    </div>
    <div className="mock-modal">
      <div className="mock-modal-head">
        <span className="mock-modal-title">
          <ShieldCheck size={16} /> Room join key generated
        </span>
        <span className="mock-close">×</span>
      </div>
      <div className="mock-warn">
        <ShieldAlert size={14} />
        <span>Shown once. PriVora stores only the SHA-256 hash of this key.</span>
      </div>
      <span className="mock-label">Raw join key</span>
      <div className="mock-copyfield">
        <code>pJ8kQ2vR7mXc4nLb9wTa3sYh6dFg1zEu5oKi0rNq8vM</code>
        <span className="mock-btn primary">
          <Copy size={11} /> Copy
        </span>
      </div>
      <span className="mock-label">Direct invite link</span>
      <div className="mock-copyfield">
        <code>privora.app/?joinKey=pJ8kQ2vR7mX…</code>
        <span className="mock-btn ghost">
          <Copy size={11} /> Copy
        </span>
      </div>
      <div className="mock-chip-row">
        <span className="chip">Viewer role</span>
        <span className="chip">
          <Clock size={11} /> 24 h
        </span>
        <span className="chip">5 uses</span>
        <span className="chip">
          <Lock size={11} /> Password
        </span>
      </div>
    </div>
  </div>
);

const ShareScreen: React.FC = () => (
  <div className="mock-share">
    <div className="mock-share-brand">
      <LogoMark size={26} />
      <div>
        <strong>PriVora Secure Share</strong>
        <span className="mock-muted">Ciphertext-only file delivery</span>
      </div>
    </div>
    <div className="mock-share-file">
      <span className="mock-file-icon large">
        <FileText size={20} />
      </span>
      <div>
        <strong>board-deck-v7.pdf</strong>
        <span className="mock-muted">14.2 MB · application/pdf</span>
      </div>
    </div>
    <div className="mock-chip-row">
      <span className="chip">
        <Clock size={11} /> Expires in 23 h
      </span>
      <span className="chip">2 downloads left</span>
      <span className="chip">
        <Lock size={11} /> Password required
      </span>
    </div>
    <label className="mock-label" htmlFor="tour-share-password">
      Decryption password
    </label>
    <div className="mock-input">••••••••••••</div>
    <div className="mock-btn primary wide">
      <Download size={12} /> Decrypt &amp; download
    </div>
    <p className="mock-legal">
      The file is decrypted on the way out. No plaintext is ever written to disk.
    </p>
  </div>
);

export const ProductTour: React.FC = () => {
  const [active, setActive] = useState<TabId>('rooms');
  const activeTab = TABS.find((tab) => tab.id === active) ?? TABS[0];

  return (
    <section className="section tour-section" id="product">
      <div className="container">
        <Reveal className="section-head">
          <span className="eyebrow">The product</span>
          <h2 className="display-2">
            The vault your team actually uses.
          </h2>
          <p className="lede">
            Not a concept mock. Every screen below maps to a shipped flow in the PriVora
            client: rooms, encrypted uploads, join keys and public share links.
          </p>
        </Reveal>

        <div className="tour-layout">
          <Reveal className="tour-nav" delay={1}>
            <div className="tour-tabs" role="tablist" aria-label="Product areas">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const selected = tab.id === active;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`tour-tab-${tab.id}`}
                    aria-selected={selected}
                    aria-controls={`tour-panel-${tab.id}`}
                    className={`tour-tab ${selected ? 'is-active' : ''}`}
                    onClick={() => setActive(tab.id)}
                  >
                    <span className="tour-tab-icon">
                      <Icon size={18} />
                    </span>
                    <span>
                      <strong>{tab.label}</strong>
                      <em>{tab.title}</em>
                    </span>
                    <ArrowRight size={15} className="tour-tab-arrow" />
                  </button>
                );
              })}
            </div>

            <div
              className="tour-detail"
              id={`tour-panel-${activeTab.id}`}
              role="tabpanel"
              aria-labelledby={`tour-tab-${activeTab.id}`}
            >
              <h3>{activeTab.title}</h3>
              <p>{activeTab.description}</p>
              <ul className="tour-points">
                {activeTab.points.map((point) => (
                  <li key={point}>
                    <Check size={14} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal className="tour-stage" delay={2}>
            <div className="mock-browser">
              <div className="mock-browser-bar">
                <span className="mock-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="mock-url">
                  <Lock size={10} />
                  {active === 'share' ? 'privora.app/s/7f3k…' : 'app.privora.local/rooms'}
                </span>
                <span className="mock-live">live</span>
              </div>
              <div className="mock-viewport">
                <div className="mock-screen">
                  {active === 'rooms' && <RoomsScreen />}
                  {active === 'vault' && <VaultScreen />}
                  {active === 'keys' && <KeysScreen />}
                  {active === 'share' && <ShareScreen />}
                </div>
              </div>
            </div>
            <p className="tour-caption">
              <span className="pulse-dot" /> Rendered from the same tokens as the real
              application — no stock screenshots.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
