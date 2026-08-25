export default function RouteCard({ route, onOpen }) {
  const tone = route.difficulty?.toLowerCase();
  return (
    <button className="route-card" onClick={() => onOpen(route.id)}>
      <div className={`route-art ${route.image || 'mountain'}`}>
        <span className={`difficulty ${tone}`}>{route.difficulty}</span>
        {route.sharedSegments != null && <span className="match">{route.sharedSegments} shared segments</span>}
      </div>
      <div className="route-content">
        <div className="eyebrow">{route.region}</div>
        <h3>{route.name}</h3>
        <p>{route.description}</p>
        <div className="route-meta">
          <span>{route.distanceKm} km</span>
          <span>{route.elevationM} m climb</span>
          {route.followedRiders?.length > 0 && <span>via {route.followedRiders[0]}</span>}
        </div>
      </div>
    </button>
  );
}
