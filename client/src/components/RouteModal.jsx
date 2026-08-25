import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import Spinner from './Spinner.jsx';

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function RouteModal({ routeId, onClose }) {
  const [route, setRoute] = useState(null);
  const [selectedSegment, setSelectedSegment] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api.route(routeId).then((data) => alive && setRoute(data)).catch(console.error).finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [routeId]);

  async function selectSegment(segment) {
    setSelectedSegment(segment.id);
    try { setLeaderboard(await api.leaderboard(segment.id)); } catch (error) { console.error(error); }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="modal">
        <button className="close" onClick={onClose} aria-label="Close">×</button>
        {loading ? <Spinner label="Opening route" /> : !route ? <p>Route unavailable.</p> : (
          <>
            <div className={`modal-hero route-art ${route.image}`}>
              <span className={`difficulty ${route.difficulty.toLowerCase()}`}>{route.difficulty}</span>
            </div>
            <div className="modal-body">
              <div className="eyebrow">{route.region}</div>
              <h2>{route.name}</h2>
              <p className="lead">{route.description}</p>
              <div className="big-metrics">
                <div><strong>{route.distanceKm}</strong><span>km</span></div>
                <div><strong>{route.elevationM}</strong><span>m elevation</span></div>
                <div><strong>{route.segments.length}</strong><span>segments</span></div>
              </div>
              <h3>Segments</h3>
              <div className="segment-list">
                {route.segments.filter(s => s.id).map((segment) => (
                  <button key={segment.id} className={selectedSegment === segment.id ? 'segment active' : 'segment'} onClick={() => selectSegment(segment)}>
                    <span><strong>{segment.name}</strong><small>{segment.type} · {segment.lengthKm} km · {segment.gradient}% avg grade</small></span>
                    <span>→</span>
                  </button>
                ))}
              </div>
              {selectedSegment && (
                <div className="leaderboard">
                  <div className="section-heading"><h3>Segment leaderboard</h3><span>fastest times</span></div>
                  {leaderboard.length === 0 ? <p className="muted">No recorded attempts yet.</p> : leaderboard.map((row, index) => (
                    <div className="leader-row" key={`${row.riderId}-${row.date}`}>
                      <b>#{index + 1}</b><span>{row.riderName}<small>{row.city}</small></span><strong>{formatTime(row.timeSeconds)}</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
