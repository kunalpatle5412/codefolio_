import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth';
import Landing from './pages/Landing';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import Dashboard from './pages/Dashboard';
import PortfolioPage, { SimulatedDomainPage } from './pages/PortfolioPage';
import { FeaturesPage, PricingPage, ThemesPage } from './pages/InfoPages';
import Seo from './components/Seo';
import { Link } from 'react-router-dom';

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="page-status">Loading your studio…</p>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function Studio() {
  const { user, setUser, logout } = useAuth();
  return <Dashboard key={user.id} user={user} onUser={setUser} onLogout={logout} />;
}

function NotFound() {
  return (
    <main id="main" className="missing-page">
      <Seo title="Page not found | CodeFolio" description="This CodeFolio page does not exist." />
      <p className="eyebrow">404</p>
      <h1>That page is not here.</h1>
      <p>The link may have moved, or the portfolio may be unpublished.</p>
      <Link className="btn btn-primary" to="/">Back to CodeFolio</Link>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/dashboard" element={<RequireAuth><Studio /></RequireAuth>} />
      <Route path="/features" element={<FeaturesPage />} />
      <Route path="/themes" element={<ThemesPage />} />
      <Route path="/pricing" element={<PricingPage />} />
      <Route path="/u/:username" element={<PortfolioPage />} />
      <Route path="/user/:username" element={<PortfolioPage />} />
      <Route path="/simulate/:host" element={<SimulatedDomainPage />} />
      <Route path="/:username" element={<PortfolioPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
