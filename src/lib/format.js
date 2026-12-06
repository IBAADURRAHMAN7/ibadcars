const trim = (v) => String(Math.round(v * 100) / 100);

// PKR follows the local convention used on PakWheels (lacs / crore); everything else uses Intl.
export function formatPrice(amount, currency = 'PKR') {
  if (amount === null || amount === undefined || amount === '' || Number.isNaN(Number(amount))) {
    return 'Call for price';
  }
  const n = Number(amount);
  if (currency === 'PKR') {
    if (n >= 1e7) return `PKR ${trim(n / 1e7)} crore`;
    if (n >= 1e5) return `PKR ${trim(n / 1e5)} lacs`;
    return `PKR ${n.toLocaleString('en-PK')}`;
  }
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(n);
  } catch {
    return `${currency} ${n.toLocaleString()}`;
  }
}

export const formatKm = (km) =>
  km === null || km === undefined || km === '' ? '—' : `${Number(km).toLocaleString()} km`;

export const formatCC = (cc) => (cc ? `${Number(cc).toLocaleString()} cc` : '—');

export const carTitle = (car) => [car.make, car.model].filter(Boolean).join(' ');

export const carFullTitle = (car) => [car.year, car.make, car.model, car.variant].filter(Boolean).join(' ');

export function timeAgo(ms) {
  if (!ms) return '';
  const s = Math.round((Date.now() - ms) / 1000);
  if (s < 60) return 'just now';
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [name, secs] of units) {
    const v = Math.floor(s / secs);
    if (v >= 1) return `${v} ${name}${v > 1 ? 's' : ''} ago`;
  }
  return '';
}
