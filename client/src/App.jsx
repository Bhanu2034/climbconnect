import { useEffect, useState } from 'react';
import Logo from './components/Logo.jsx';
import RouteModal from './components/RouteModal.jsx';
import Spinner from './components/Spinner.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Routes from './pages/Routes.jsx';
import HowItWorks from './pages/HowItWorks.jsx';
import { api } from './lib/api.js';
import './styles/app.css';

export default function App() {
  const [riders, setRiders] = useState([]);
  const [riderId, setRiderId] = useState('rider-ananya');
  const [tab, setTab] = useState('dashboard');
  const [routeId, setRouteId] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function loadAppData() {
      try {
        setLoading(true);
        setError(null);

        const [ridersResponse, statsResponse] = await Promise.all([
          api.riders(),
          api.stats()
        ]);

        if (!mounted) return;

        setRiders(
          Array.isArray(ridersResponse) ? ridersResponse : []
        );

        setStats(statsResponse || null);
      } catch (err) {
        console.error('Failed to load ClimbConnect:', err);

        if (mounted) {
          setError(
            'Unable to load ClimbConnect data. Please check that the API and CognoDB are running.'
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadAppData();

    return () => {
      mounted = false;
    };
  }, []);


  if (loading) {
    return (
      <div className="app-shell">
        <header className="topbar">
          <Logo />
        </header>

        <main>
          <Spinner label="Connecting to CognoDB" />
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-shell">
        <header className="topbar">
          <Logo />
        </header>

        <main>
          <div className="error-state">
            <h2>Something went wrong</h2>
            <p>{error}</p>
            <button onClick={() => window.location.reload()}>
              Try again
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (riders.length === 0) {
    return (
      <div className="app-shell">
        <header className="topbar">
          <Logo />
        </header>

        <main>
          <div className="empty-state">
            <h2>No riders found</h2>
            <p>
              Your CognoDB instance is connected, but no rider seed data
              was found.
            </p>
          </div>
        </main>
      </div>
    );
  }

  const rider = riders.find((r) => r.id === riderId) || riders[0];

  return (
    <div className="app-shell">
      <header className="topbar">
        <Logo />

        <nav>
          <button
            className={
              tab === 'dashboard'
                ? 'nav-link active'
                : 'nav-link'
            }
            onClick={() => setTab('dashboard')}
          >
            My graph
          </button>

          <button
            className={
              tab === 'routes'
                ? 'nav-link active'
                : 'nav-link'
            }
            onClick={() => setTab('routes')}
          >
            Routes
          </button>

          <button
            className={
              tab === 'how'
                ? 'nav-link active'
                : 'nav-link'
            }
            onClick={() => setTab('how')}
          >
            Why graph?
          </button>
        </nav>

        <div className="rider-picker">
          <span>Riding as</span>

          <select
            value={riderId}
            onChange={(e) => setRiderId(e.target.value)}
          >
            {riders.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <div className="avatar">
            {rider.avatar}
          </div>
        </div>
      </header>

      <main>
        {tab === 'dashboard' && (
          <Dashboard
            riderId={riderId}
            onOpenRoute={setRouteId}
          />
        )}

        {tab === 'routes' && (
          <Routes onOpenRoute={setRouteId} />
        )}

        {tab === 'how' && <HowItWorks />}
      </main>

      <footer>
        <span>ClimbConnect</span>

        <span>
          {stats
            ? `${stats.routes} routes · ${stats.segments} segments · ${stats.activeRiders} riders`
            : 'Graph-powered cycling discovery'}
        </span>

        <span>Built with CognoDB + Neo4j driver</span>
      </footer>

      {routeId && (
        <RouteModal
          routeId={routeId}
          onClose={() => setRouteId(null)}
        />
      )}
    </div>
  );
}