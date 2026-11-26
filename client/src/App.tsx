import React, { Suspense, useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthPage } from './pages/AuthPage';
import { RoomsPage } from './pages/RoomsPage';
import { RoomDetailPage } from './pages/RoomDetailPage';
import { PublicSharePage } from './pages/PublicSharePage';

const LandingPage = React.lazy(() =>
  import('./pages/LandingPage').then((m) => ({ default: m.LandingPage }))
);

/** Full-screen boot state while the silent session refresh resolves. */
const VaultLoader: React.FC = () => (
  <div className="app-loader" role="status" aria-live="polite">
    <div className="app-loader-mark">
      <div className="app-loader-ring" />
    </div>
    <p>Verifying vault session…</p>
  </div>
);

/** Scrolls to the top on navigation, unless the target is an in-page anchor. */
const ScrollManager: React.FC = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
};

const RequireAuth: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <VaultLoader />;
  if (!user) {
    return <Navigate to={`/login${location.search}`} replace state={{ from: location }} />;
  }
  return children;
};

const PublicAuthOnly: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <VaultLoader />;
  if (user) return <Navigate to="/app/rooms" replace />;
  return children;
};

const RoomsRoute: React.FC = () => {
  const navigate = useNavigate();
  return <RoomsPage onSelectRoom={(roomId) => navigate(`/app/rooms/${roomId}`)} />;
};

const RoomRoute: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();

  if (!roomId) return <Navigate to="/app/rooms" replace />;

  return <RoomDetailPage roomId={roomId} onBack={() => navigate('/app/rooms')} />;
};

const ShareRoute: React.FC = () => {
  const { shareKey } = useParams<{ shareKey: string }>();
  if (!shareKey) return <Navigate to="/" replace />;
  return <PublicSharePage shareKey={shareKey} />;
};

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <ScrollManager />
          <Suspense fallback={<VaultLoader />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route
                path="/login"
                element={
                  <PublicAuthOnly>
                    <AuthPage mode="login" />
                  </PublicAuthOnly>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicAuthOnly>
                    <AuthPage mode="register" />
                  </PublicAuthOnly>
                }
              />
              <Route
                path="/app"
                element={
                  <RequireAuth>
                    <Navigate to="/app/rooms" replace />
                  </RequireAuth>
                }
              />
              <Route
                path="/app/rooms"
                element={
                  <RequireAuth>
                    <RoomsRoute />
                  </RequireAuth>
                }
              />
              <Route
                path="/app/rooms/:roomId"
                element={
                  <RequireAuth>
                    <RoomRoute />
                  </RequireAuth>
                }
              />
              <Route
                path="/rooms"
                element={
                  <RequireAuth>
                    <Navigate to="/app/rooms" replace />
                  </RequireAuth>
                }
              />
              <Route path="/s/:shareKey" element={<ShareRoute />} />
              <Route path="/admin/audit" element={<Navigate to="/app/rooms" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
