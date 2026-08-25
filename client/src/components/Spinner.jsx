export default function Spinner({ label = 'Loading' }) {
  return <div className="loading"><span className="spinner" />{label}</div>;
}
