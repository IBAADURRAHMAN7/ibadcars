const labels = { available: 'Available', reserved: 'Reserved', sold: 'Sold' };

export default function StatusBadge({ status = 'available' }) {
  return <span className={`status status--${status}`}>{labels[status] || status}</span>;
}
