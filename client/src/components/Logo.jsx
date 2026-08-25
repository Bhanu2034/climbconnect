export default function Logo() {
  return (
    <div className="brand">
      <div className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" role="img">
          <path d="M4 25 12 8l5 10 4-7 7 14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="8" r="2.5" fill="currentColor" />
        </svg>
      </div>
      <div><strong>ClimbConnect</strong><span>ride the graph</span></div>
    </div>
  );
}
