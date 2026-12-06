import { catalog, makes as localMakes } from '../data/carCatalog';

const cache = new Map();

const findMakeKey = (make) =>
  Object.keys(catalog).find((m) => m.toLowerCase() === String(make || '').trim().toLowerCase());

export const getMakes = () => localMakes;

export function getLocalModels(make) {
  const key = findMakeKey(make);
  return key ? catalog[key] : [];
}

const titleCase = (s) =>
  s.length <= 3 || /\d/.test(s) ? s : s.toLowerCase().replace(/(^|[\s-])\S/g, (c) => c.toUpperCase());

// Local catalog first, then any extra models the free NHTSA vPIC database knows about.
export async function getModels(make) {
  const name = String(make || '').trim();
  if (!name) return [];
  const local = getLocalModels(name);
  const cacheKey = name.toLowerCase();
  if (cache.has(cacheKey)) return cache.get(cacheKey);

  let merged = local;
  try {
    const res = await fetch(
      `https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMake/${encodeURIComponent(name)}?format=json`,
    );
    if (res.ok) {
      const json = await res.json();
      const seen = new Set(local.map((m) => m.toLowerCase()));
      const extra = [];
      for (const r of json.Results || []) {
        const m = titleCase(String(r.Model_Name || '').trim());
        if (m && !seen.has(m.toLowerCase())) {
          seen.add(m.toLowerCase());
          extra.push(m);
        }
      }
      extra.sort((a, b) => a.localeCompare(b));
      merged = [...local, ...extra];
    }
  } catch {
    // Offline or blocked: the local catalog is enough.
  }
  cache.set(cacheKey, merged);
  return merged;
}
