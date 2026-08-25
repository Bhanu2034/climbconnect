import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import StatCard from '../components/StatCard.jsx';
import RouteCard from '../components/RouteCard.jsx';
import Spinner from '../components/Spinner.jsx';

export default function Dashboard({ riderId, onOpenRoute }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setData(null); setError('');
    api.dashboard(riderId).then(setData).catch((e) => setError(e.message));
  }, [riderId]);

  if (error) return <div className="error-state"><strong>Could not load your graph.</strong><p>{error}</p><span>Check that the CognoDB instance is running and the API has the correct credentials.</span></div>;
  if (!data) return <Spinner label="Traversing your riding graph" />;

  const { profile, recentRides, recommendations } = data;
  return (
    <div className="page">
      <section className="hero-copy">
        <div>
          <div className="eyebrow">Personal riding graph</div>
          <h1>Good rides are<br /><em>connected.</em></h1>
          <p>Discover your next route from the roads, climbs and riders already connected to your riding history.</p>
        </div>
        <div className="hero-note"><span className="pulse" />Live graph recommendations</div>
      </section>

      <section className="stats-grid">
        <StatCard label="Routes ridden" value={profile.routesRidden} detail="in your graph" icon="↗" />
        <StatCard label="Segments covered" value={profile.segmentsCovered} detail="unique segments" icon="⌁" />
        <StatCard label="Achievements" value={profile.achievements} detail="recorded efforts" icon="★" />
        <StatCard label="Rider level" value={profile.level} detail={profile.city} icon="●" />
      </section>

      <section className="content-section">
        <div className="section-heading">
          <div><div className="eyebrow">Graph recommendation</div><h2>Routes your network already knows</h2></div>
          <span>{recommendations.length} matches</span>
        </div>
        {recommendations.length ? <div className="route-grid">{recommendations.map(route => <RouteCard key={route.id} route={route} onOpen={onOpenRoute} />)}</div> : <div className="empty-state">Ride or follow a few more riders to unlock recommendations.</div>}
      </section>

      <section className="content-section recent-section">
        <div className="section-heading"><div><div className="eyebrow">Your activity</div><h2>Recent rides</h2></div></div>
        <div className="ride-table">
          {recentRides.map((ride) => <div className="ride-row" key={`${ride.routeId}-${ride.date}`}><div className="ride-dot" /><div><strong>{ride.routeName}</strong><small>{ride.region} · {ride.date}</small></div><span>{ride.durationMin} min</span><span>{ride.avgSpeed} km/h</span><b className={ride.difficulty.toLowerCase()}>{ride.difficulty}</b></div>)}
        </div>
      </section>
    </div>
  );
}
