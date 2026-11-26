import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
  Lock,
  LockKeyhole,
  Mail,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from '../context/ThemeContext';
import { Logo } from '../components/brand/Logo';
import '../styles/auth.css';

interface AuthPageProps {
  mode: 'login' | 'register';
}

const PROOF = [
  {
    icon: LockKeyhole,
    title: 'Sealed per file',
    copy: 'Every upload gets its own 256-bit key, wrapped before it is stored.',
  },
  {
    icon: Fingerprint,
    title: 'Sessions stay in memory',
    copy: 'The access token never touches localStorage or sessionStorage.',
  },
  {
    icon: KeyRound,
    title: 'Invite with a key',
    copy: 'Capped, expiring join keys replace shared passwords.',
  },
];

const strengthFor = (password: string) => {
  if (!password) return { score: 0, label: 'At least 12 characters' };
  let score = 0;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password)) score += 1;

  const labels = [
    'Too short — 12 characters minimum',
    'Weak — add length or variety',
    'Fair — keep going',
    'Strong password',
    'Excellent password',
  ];

  return { score, label: labels[Math.min(score, 4)] };
};

export const AuthPage: React.FC<AuthPageProps> = ({ mode }) => {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === 'register';
  const strength = useMemo(() => strengthFor(password), [password]);

  useEffect(() => {
    document.title = isRegister
      ? 'Create your vault · PriVora'
      : 'Sign in · PriVora';
  }, [isRegister]);

  const destination = () => {
    const params = new URLSearchParams(location.search);
    const joinKey = params.get('joinKey') || params.get('key');
    if (joinKey) return `/app/rooms?joinKey=${encodeURIComponent(joinKey)}`;

    const from = (location.state as { from?: { pathname?: string; search?: string } } | null)?.from;
    if (from?.pathname?.startsWith('/app')) {
      return `${from.pathname}${from.search ?? ''}`;
    }
    return '/app/rooms';
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (isRegister) {
        await register(email, username, password);
      } else {
        await login(identifier, password);
      }
      navigate(destination(), { replace: true });
    } catch (err: unknown) {
      const message =
        typeof err === 'object' && err !== null && 'error' in err
          ? (err as { error?: { message?: string } }).error?.message
          : undefined;
      setError(message || 'Authentication failed. Check your credentials and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page grain">
      <aside className="auth-aside" aria-hidden="false">
        <div className="auth-aside-grid" aria-hidden="true" />
        <div className="auth-orbit" aria-hidden="true">
          <span className="auth-orbit-ring ring-a" />
          <span className="auth-orbit-ring ring-b" />
          <span className="auth-orbit-core">
            <ShieldCheck size={30} />
          </span>
        </div>

        <Link to="/" className="auth-brand" aria-label="PriVora home">
          <Logo />
        </Link>

        <div className="auth-aside-body">
          <span className="eyebrow">Envelope-encrypted storage</span>
          <h1>Your work, sealed room by room.</h1>
          <p>
            PriVora gives every project an encrypted room. Per-file keys, role-scoped access
            and revocation that lands in the same request.
          </p>

          <ul className="auth-proof">
            {PROOF.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title}>
                  <span className="auth-proof-icon">
                    <Icon size={17} />
                  </span>
                  <div>
                    <strong>{item.title}</strong>
                    <span>{item.copy}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="auth-aside-foot">
          <span>AES-256-GCM</span>
          <span>Argon2id</span>
          <span>Uniform 404</span>
          <span>Socket.IO</span>
        </div>
      </aside>

      <main className="auth-panel">
        <div className="auth-panel-top">
          <Link to="/" className="auth-back">
            <ArrowLeft size={15} /> Back to home
          </Link>
          <Link to="/" className="auth-mobile-brand" aria-label="PriVora home">
            <Logo compact />
          </Link>
          <ThemeToggle compact />
        </div>

        <div className="auth-card">
          <header className="auth-head">
            <span className="auth-kicker">
              {isRegister ? 'Create identity' : 'Welcome back'}
            </span>
            <h2>{isRegister ? 'Create your vault' : 'Unlock your vault'}</h2>
            <p>
              {isRegister
                ? 'One identity for every encrypted room you own or join.'
                : 'Sign in to open your rooms and encrypted files.'}
            </p>
          </header>

          {error && (
            <div className="alert alert-error auth-alert" role="alert">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            {isRegister ? (
              <>
                <div className="field">
                  <label className="field-label" htmlFor="auth-email">
                    Email address
                  </label>
                  <div className="input-wrap">
                    <Mail size={17} className="input-icon" />
                    <input
                      id="auth-email"
                      type="email"
                      required
                      autoComplete="email"
                      className="input-field"
                      placeholder="alice@example.com"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                    />
                  </div>
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="auth-username">
                    Username
                  </label>
                  <div className="input-wrap">
                    <UserIcon size={17} className="input-icon" />
                    <input
                      id="auth-username"
                      type="text"
                      required
                      minLength={3}
                      maxLength={50}
                      pattern="[a-zA-Z0-9_\-]+"
                      autoComplete="username"
                      className="input-field"
                      placeholder="alice_vault"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                    />
                  </div>
                  <span className="field-hint">
                    Letters, numbers, underscores and hyphens. 3–50 characters.
                  </span>
                </div>
              </>
            ) : (
              <div className="field">
                <label className="field-label" htmlFor="auth-identifier">
                  Email or username
                </label>
                <div className="input-wrap">
                  <UserIcon size={17} className="input-icon" />
                  <input
                    id="auth-identifier"
                    type="text"
                    required
                    autoComplete="username"
                    className="input-field"
                    placeholder="alice@example.com or alice_vault"
                    value={identifier}
                    onChange={(event) => setIdentifier(event.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="field">
              <label className="field-label" htmlFor="auth-password">
                {isRegister ? 'Master password' : 'Password'}
              </label>
              <div className="input-wrap has-action">
                <Lock size={17} className="input-icon" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={isRegister ? 12 : undefined}
                  maxLength={128}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  className="input-field"
                  placeholder="••••••••••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {isRegister && (
                <div className="strength" data-score={strength.score}>
                  <div className="strength-bars" aria-hidden="true">
                    {[1, 2, 3, 4].map((segment) => (
                      <span
                        key={segment}
                        className={`strength-bar ${strength.score >= segment ? 'is-on' : ''}`}
                      />
                    ))}
                  </div>
                  <span className="strength-label">{strength.label}</span>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary btn-lg auth-submit"
            >
              {submitting ? (
                <>
                  <span className="auth-spinner" aria-hidden="true" />
                  {isRegister ? 'Creating vault…' : 'Verifying…'}
                </>
              ) : (
                <>
                  {isRegister ? 'Create vault account' : 'Unlock vault'}
                  <ArrowRight size={16} className="btn-arrow" />
                </>
              )}
            </button>
          </form>

          <div className="auth-switch">
            <span>
              {isRegister ? 'Already have a vault?' : 'New to PriVora?'}
            </span>
            <Link to={`${isRegister ? '/login' : '/register'}${location.search}`}>
              {isRegister ? 'Sign in' : 'Create an account'}
            </Link>
          </div>
        </div>

        <p className="auth-legal">
          Session tokens are held in memory. The refresh cookie is HttpOnly, SameSite=Strict
          and rotated on every use.
        </p>
      </main>
    </div>
  );
};
