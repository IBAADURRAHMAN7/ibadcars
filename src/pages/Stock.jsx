import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Page from '../components/Page';
import CarCard from '../components/CarCard';
import Icon from '../components/Icon';
import Spinner from '../components/Spinner';
import BottomSheet from '../components/BottomSheet';
import { useCars } from '../context/CarsContext';
import { activeFilterCount, applyFilters, FILTER_KEYS, paramsToFilters, tally } from '../lib/filters';
import { SORTS, TRANSMISSIONS, FUELS } from '../data/options';
import { site } from '../config/site';

function SelectField({ label, value, onChange, options, anyLabel = 'Any' }) {
  return (
    <div className="field">
      <label>{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{anyLabel}</option>
        {options.map(([v, count]) => (
          <option key={v} value={v}>
            {v}
            {count !== undefined ? ` (${count})` : ''}
          </option>
        ))}
      </select>
    </div>
  );
}

function ChipGroup({ label, value, onChange, options }) {
  return (
    <fieldset className="field">
      <legend>{label}</legend>
      <div className="chips chips--wrap">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            className={`chip ${value === o ? 'is-on' : ''}`}
            aria-pressed={value === o}
            onClick={() => onChange(value === o ? '' : o)}
          >
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function FilterFields({ cars, f, set }) {
  const pool = cars.filter((c) => (f.view === 'sold' ? c.status === 'sold' : c.status !== 'sold'));
  const models = tally(f.make ? pool.filter((c) => c.make === f.make) : [], 'model');
  const years = [...new Set(pool.map((c) => c.year))].sort((a, b) => b - a).map((y) => [y]);
  const presentFuels = FUELS.filter((x) => pool.some((c) => c.fuel === x));
  const presentTrans = TRANSMISSIONS.filter((x) => pool.some((c) => c.transmission === x));
  return (
    <div className="filters">
      <SelectField label="Make" value={f.make} options={tally(pool, 'make')} onChange={(v) => set({ make: v, model: '' })} />
      {f.make && <SelectField label="Model" value={f.model} options={models} onChange={(v) => set({ model: v })} />}
      <SelectField label="Body type" value={f.body} options={tally(pool, 'bodyType')} onChange={(v) => set({ body: v })} />
      {presentFuels.length > 1 && <ChipGroup label="Fuel" value={f.fuel} options={presentFuels} onChange={(v) => set({ fuel: v })} />}
      {presentTrans.length > 1 && (
        <ChipGroup label="Transmission" value={f.trans} options={presentTrans} onChange={(v) => set({ trans: v })} />
      )}
      <div className="field-row">
        <div className="field">
          <label htmlFor="minPrice">Min price</label>
          <input id="minPrice" inputMode="numeric" placeholder="0" value={f.minPrice} onChange={(e) => set({ minPrice: e.target.value.replace(/\D/g, '') })} />
        </div>
        <div className="field">
          <label htmlFor="maxPrice">Max price</label>
          <input id="maxPrice" inputMode="numeric" placeholder="Any" value={f.maxPrice} onChange={(e) => set({ maxPrice: e.target.value.replace(/\D/g, '') })} />
        </div>
      </div>
      <div className="field-row">
        <SelectField label="From year" value={f.minYear} options={years} onChange={(v) => set({ minYear: v })} />
        <SelectField label="To year" value={f.maxYear} options={years} onChange={(v) => set({ maxYear: v })} />
      </div>
      <SelectField label="City" value={f.city} options={tally(pool, 'city')} onChange={(v) => set({ city: v })} anyLabel="Anywhere" />
    </div>
  );
}

export default function Stock() {
  const { cars, loading, error } = useCars();
  const [params, setParams] = useSearchParams();
  const [sheet, setSheet] = useState(false);
  const f = paramsToFilters(params);
  const results = useMemo(() => applyFilters(cars, f), [cars, params]); // eslint-disable-line react-hooks/exhaustive-deps
  const activeCount = activeFilterCount(f);
  const soldCount = cars.filter((c) => c.status === 'sold').length;

  const set = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };
  const clear = () => {
    const next = new URLSearchParams(params);
    FILTER_KEYS.forEach((k) => next.delete(k));
    setParams(next, { replace: true });
  };

  return (
    <Page title={`Stock – ${site.name}`} className="stock">
      <div className="stock__head">
        <div className="stock__title">
          <h1>{f.view === 'sold' ? 'Sold cars' : 'Cars in stock'}</h1>
          <p className="muted">
            {loading ? 'Loading…' : `${results.length} ${results.length === 1 ? 'car' : 'cars'}`}
          </p>
        </div>
        {soldCount > 0 && (
          <div className="segmented" role="tablist" aria-label="Which cars">
            {[
              ['stock', 'In stock'],
              ['sold', 'Sold'],
            ].map(([v, l]) => (
              <button key={v} type="button" role="tab" aria-selected={f.view === v} onClick={() => set({ view: v === 'stock' ? '' : v })}>
                {f.view === v && <motion.span layoutId="view-pill" className="segmented__pill" />}
                <span>{l}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="stock__toolbar">
        <label className="search">
          <Icon name="search" size={18} />
          <input
            type="search"
            placeholder="Search make, model, colour or city"
            value={f.q}
            onChange={(e) => set({ q: e.target.value })}
            aria-label="Search cars"
          />
        </label>
        <button type="button" className="btn btn--outline stock__filter-btn" onClick={() => setSheet(true)}>
          <Icon name="filter" size={18} /> Filters
          {activeCount > 0 && <span className="dot-count">{activeCount}</span>}
        </button>
        <select className="sort" value={f.sort} onChange={(e) => set({ sort: e.target.value === 'newest' ? '' : e.target.value })} aria-label="Sort by">
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div className="stock__layout">
        <aside className="stock__aside" aria-label="Filters">
          <div className="stock__aside-head">
            <h2>Filters</h2>
            {activeCount > 0 && (
              <button type="button" className="link" onClick={clear}>
                Clear all
              </button>
            )}
          </div>
          <FilterFields cars={cars} f={f} set={set} />
        </aside>

        <section className="stock__results">
          {loading ? (
            <Spinner label="Loading cars" />
          ) : error ? (
            <div className="empty">
              <h2>Couldn&rsquo;t load the stock</h2>
              <p>{error.message}. Check your connection and refresh the page.</p>
            </div>
          ) : results.length === 0 ? (
            <div className="empty">
              <h2>No cars match these filters</h2>
              <p>Try a wider price range or a different make.</p>
              {(activeCount > 0 || f.q) && (
                <button type="button" className="btn btn--dark" onClick={() => { clear(); }}>
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <motion.div layout className="grid">
              <AnimatePresence mode="popLayout">
                {results.map((car) => (
                  <motion.div
                    key={car.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.2 }}
                  >
                    <CarCard car={car} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </section>
      </div>

      <BottomSheet
        open={sheet}
        onClose={() => setSheet(false)}
        title="Filters"
        footer={
          <>
            <button type="button" className="btn btn--quiet" onClick={clear} disabled={!activeCount}>
              Clear all
            </button>
            <button type="button" className="btn btn--dark" onClick={() => setSheet(false)}>
              Show {results.length} {results.length === 1 ? 'car' : 'cars'}
            </button>
          </>
        }
      >
        <FilterFields cars={cars} f={f} set={set} />
      </BottomSheet>
    </Page>
  );
}
