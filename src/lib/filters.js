export const FILTER_KEYS = ['q', 'make', 'model', 'body', 'fuel', 'trans', 'city', 'minPrice', 'maxPrice', 'minYear', 'maxYear'];

export const paramsToFilters = (sp) => ({
  ...Object.fromEntries(FILTER_KEYS.map((k) => [k, sp.get(k) || ''])),
  view: sp.get('view') || 'stock',
  sort: sp.get('sort') || 'newest',
});

export const activeFilterCount = (f) => FILTER_KEYS.filter((k) => k !== 'q' && f[k]).length;

const eq = (a, b) => String(a || '').toLowerCase() === String(b || '').toLowerCase();

export function applyFilters(cars, f) {
  const q = f.q.trim().toLowerCase();
  const terms = q ? q.split(/\s+/) : [];
  const num = (v) => (v === '' ? null : Number(v));
  const [minP, maxP, minY, maxY] = [num(f.minPrice), num(f.maxPrice), num(f.minYear), num(f.maxYear)];

  const list = cars.filter((c) => {
    if (f.view === 'sold' ? c.status !== 'sold' : c.status === 'sold') return false;
    if (f.make && !eq(c.make, f.make)) return false;
    if (f.model && !eq(c.model, f.model)) return false;
    if (f.body && !eq(c.bodyType, f.body)) return false;
    if (f.fuel && !eq(c.fuel, f.fuel)) return false;
    if (f.trans && !eq(c.transmission, f.trans)) return false;
    if (f.city && !eq(c.city, f.city)) return false;
    if (minP !== null && (c.price ?? Infinity) < minP) return false;
    if (maxP !== null && (c.price ?? Infinity) > maxP) return false;
    if (minY !== null && c.year < minY) return false;
    if (maxY !== null && c.year > maxY) return false;
    if (terms.length) {
      const hay = [c.make, c.model, c.variant, c.year, c.color, c.city, c.bodyType, c.fuel, c.transmission]
        .join(' ')
        .toLowerCase();
      if (!terms.every((t) => hay.includes(t))) return false;
    }
    return true;
  });

  const by = {
    newest: (a, b) => b.createdAt - a.createdAt,
    'price-asc': (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
    'price-desc': (a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity),
    'year-desc': (a, b) => b.year - a.year,
    'mileage-asc': (a, b) => (a.mileage ?? Infinity) - (b.mileage ?? Infinity),
  }[f.sort] || ((a, b) => b.createdAt - a.createdAt);

  // Reserved cars stay visible but sit after the ones you can still buy.
  return list.sort((a, b) => (a.status === 'reserved') - (b.status === 'reserved') || by(a, b));
}

// Distinct values with counts, for filter dropdowns built from what's actually in stock.
export function tally(cars, key) {
  const m = new Map();
  for (const c of cars) {
    const v = c[key];
    if (v) m.set(v, (m.get(v) || 0) + 1);
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
}
