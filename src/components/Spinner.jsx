export default function Spinner({ label = 'Loading' }) {
  return (
    <div className="spinner" role="status">
      <svg viewBox="0 0 50 50" width="40" height="40" aria-hidden="true">
        <circle cx="25" cy="25" r="20" fill="none" strokeWidth="4" />
      </svg>
      <span>{label}</span>
    </div>
  );
}
