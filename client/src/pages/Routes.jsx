import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import RouteCard from '../components/RouteCard.jsx';
import Spinner from '../components/Spinner.jsx';

export default function Routes({ onOpenRoute }) {
  const [routes, setRoutes] = useState([]);
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');

  useEffect(() => { api.routes().then(setRoutes).catch(console.error); }, []);
  const visible = useMemo(() => routes.filter(r => (filter === 'All' || r.difficulty === filter) && `${r.name} ${r.region}`.toLowerCase().includes(query.toLowerCase())), [routes, filter, query]);

  if (!routes.length) return <Spinner label="Loading route library" />;
  return <div className="page"><section className="page-heading"><div><div className="eyebrow">Explore the graph</div><h1>Route library</h1><p>Browse routes by difficulty, then open a route to inspect its connected segments and leaderboard.</p></div><div className="search-wrap"><span>⌕</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search routes or regions" /></div></section>
    <div className="filters">{['All', 'Easy', 'Moderate', 'Hard'].map(item => <button key={item} className={filter === item ? 'filter active' : 'filter'} onClick={() => setFilter(item)}>{item}</button>)}<span>{visible.length} routes</span></div>
    <div className="route-grid">{visible.map(route => <RouteCard key={route.id} route={route} onOpen={onOpenRoute} />)}</div>
  </div>;
}
