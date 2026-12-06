import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Page from '../components/Page';
import Icon from '../components/Icon';
import Combobox from '../components/Combobox';
import ImageUploader from '../components/ImageUploader';
import Spinner from '../components/Spinner';
import { useCars } from '../context/CarsContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { deleteImage, newCarId, saveCar } from '../lib/cars';
import { isFirebaseConfigured } from '../lib/firebase';
import { getMakes, getModels, getLocalModels } from '../lib/models';
import {
  ASSEMBLY, BODY_TYPES, CITIES, COLORS, CONDITIONS, CURRENCIES, FEATURES, FUELS, STATUSES, TRANSMISSIONS,
} from '../data/options';
import { formatPrice } from '../lib/format';
import { site } from '../config/site';

const thisYear = new Date().getFullYear();
const YEARS = Array.from({ length: thisYear + 2 - 1950 }, (_, i) => thisYear + 1 - i);

const blank = {
  make: '', model: '', variant: '', year: String(thisYear), price: '', currency: site.currency, negotiable: true,
  mileage: '', fuel: 'Petrol', transmission: 'Automatic', engineCC: '', bodyType: '', color: '', assembly: 'Local',
  condition: 'Used', city: '', country: '', registeredIn: '', status: 'available', featured: false, features: [],
  description: '',
};

const fromCar = (car) => {
  const f = { ...blank };
  Object.keys(blank).forEach((k) => {
    const v = car[k];
    if (v !== undefined && v !== null) f[k] = typeof blank[k] === 'string' ? String(v) : v;
  });
  return f;
};

function Select({ label, value, onChange, options, placeholder }) {
  return (
    <div className="field">
      <label>{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => {
          const [v, l] = typeof o === 'object' ? [o.value, o.label] : [o, o];
          return (
            <option key={v} value={v}>
              {l}
            </option>
          );
        })}
      </select>
    </div>
  );
}

function Text({ label, value, onChange, suffix, list, required, ...rest }) {
  return (
    <div className="field">
      <label>
        {label}
        {required && <span className="req"> *</span>}
      </label>
      <div className={suffix ? 'input-suffix' : undefined}>
        <input value={value} onChange={(e) => onChange(e.target.value)} list={list} required={required} {...rest} />
        {suffix && <span>{suffix}</span>}
      </div>
    </div>
  );
}

export default function CarEditor() {
  const { id: routeId } = useParams();
  const isNew = !routeId;
  const { cars, loading } = useCars();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [carId] = useState(() => routeId || newCarId());
  const existing = cars.find((c) => c.id === carId);
  const [form, setForm] = useState(blank);
  const [images, setImages] = useState([]);
  const [removed, setRemoved] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [models, setModels] = useState([]);
  const [modelsLoading, setModelsLoading] = useState(false);
  const loaded = useRef(isNew);
  // Storage paths uploaded during this visit; deleted again if the edit is cancelled.
  const fresh = useRef([]);

  useEffect(() => {
    if (!loaded.current && existing) {
      setForm(fromCar(existing));
      setImages(existing.images || []);
      loaded.current = true;
    }
  }, [existing]);

  useEffect(() => {
    const make = form.make.trim();
    setModels(getLocalModels(make));
    if (!make) return undefined;
    let cancelled = false;
    const t = setTimeout(async () => {
      setModelsLoading(true);
      const list = await getModels(make);
      if (!cancelled) {
        setModels(list);
        setModelsLoading(false);
      }
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(t);
      setModelsLoading(false);
    };
  }, [form.make]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const field = (k) => (v) => set({ [k]: v });

  const trackedSetImages = useCallback((updater) => {
    setImages((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      next.forEach((img) => {
        if (!prev.includes(img) && !fresh.current.includes(img.path)) fresh.current.push(img.path);
      });
      return next;
    });
  }, []);

  const removeImage = (img) => {
    setImages((list) => list.filter((x) => x !== img));
    setRemoved((r) => [...r, img.path]);
  };

  const toggleFeature = (f) =>
    set({ features: form.features.includes(f) ? form.features.filter((x) => x !== f) : [...form.features, f] });

  const save = async (e) => {
    e.preventDefault();
    if (!isFirebaseConfigured) {
      toast('Demo mode: connect Firebase to save cars.', 'error');
      return;
    }
    if (!form.make.trim() || !form.model.trim()) {
      toast('Add the make and model first.', 'error');
      return;
    }
    setSaving(true);
    try {
      await saveCar(carId, { ...form, images }, { isNew, uid: user?.uid });
      await Promise.allSettled(removed.map(deleteImage));
      fresh.current = [];
      toast(isNew ? 'Car added to stock' : 'Changes saved');
      navigate('/admin');
    } catch (err) {
      toast(`Couldn't save: ${err.message}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const cancel = () => {
    // Photos uploaded during this visit aren't referenced by any saved car yet.
    fresh.current.forEach((p) => deleteImage(p).catch(() => {}));
    navigate(-1);
  };

  if (!isNew && !existing) {
    if (loading) return <Spinner label="Loading car" />;
    return (
      <Page title="Car not found" className="narrow">
        <div className="empty">
          <h1>Car not found</h1>
          <p>It may have been deleted.</p>
          <Link to="/admin" className="btn btn--dark">
            Back to your garage
          </Link>
        </div>
      </Page>
    );
  }

  const pricePreview = form.price ? formatPrice(Number(form.price), form.currency) : '';

  return (
    <Page title={isNew ? 'Add a car' : 'Edit car'} className="editor">
      <form onSubmit={save}>
        <div className="editor__head">
          <button type="button" className="icon-btn icon-btn--soft" onClick={cancel} aria-label="Back">
            <Icon name="left" />
          </button>
          <h1>{isNew ? 'Add a car' : `Edit ${[form.year, form.make, form.model].filter(Boolean).join(' ')}`}</h1>
        </div>

        <section className="panel">
          <h2>Photos</h2>
          <p className="muted small">The first photo is the cover in the stock list. Landscape shots look best.</p>
          <ImageUploader
            carId={carId}
            images={images}
            setImages={trackedSetImages}
            onRemove={removeImage}
            onBusyChange={setUploading}
            disabled={!isFirebaseConfigured}
          />
        </section>

        <section className="panel">
          <h2>The car</h2>
          <div className="grid-form">
            <Combobox label="Make" required value={form.make} onChange={(v) => set({ make: v })} options={getMakes()} placeholder="Toyota" />
            <Combobox
              label="Model"
              required
              value={form.model}
              onChange={field('model')}
              options={models}
              loading={modelsLoading}
              placeholder={form.make ? 'Start typing a model' : 'Pick a make first'}
            />
            <Text label="Variant" value={form.variant} onChange={field('variant')} placeholder="Altis Grande 1.8" />
            <Select label="Year" value={form.year} onChange={field('year')} options={YEARS.map(String)} />
            <Select label="Body type" value={form.bodyType} onChange={field('bodyType')} options={BODY_TYPES} placeholder="Choose" />
            <Text label="Colour" value={form.color} onChange={field('color')} list="colour-list" placeholder="White" />
          </div>
          <datalist id="colour-list">
            {COLORS.map((c) => (
              <option key={c.name} value={c.name} />
            ))}
          </datalist>
        </section>

        <section className="panel">
          <h2>Specs</h2>
          <div className="grid-form">
            <Text label="Mileage" value={form.mileage} onChange={(v) => set({ mileage: v.replace(/\D/g, '') })} inputMode="numeric" suffix="km" placeholder="45000" />
            <Text label="Engine" value={form.engineCC} onChange={(v) => set({ engineCC: v.replace(/\D/g, '') })} inputMode="numeric" suffix="cc" placeholder="1800" />
            <Select label="Fuel" value={form.fuel} onChange={field('fuel')} options={FUELS} />
            <Select label="Transmission" value={form.transmission} onChange={field('transmission')} options={TRANSMISSIONS} />
            <Select label="Assembly" value={form.assembly} onChange={field('assembly')} options={ASSEMBLY} />
            <Select label="Condition" value={form.condition} onChange={field('condition')} options={CONDITIONS} />
          </div>
        </section>

        <section className="panel">
          <h2>Price</h2>
          <div className="grid-form">
            <div className="field">
              <label htmlFor="price">Asking price</label>
              <input
                id="price"
                inputMode="numeric"
                value={form.price}
                onChange={(e) => set({ price: e.target.value.replace(/\D/g, '') })}
                placeholder="Leave empty to show “Call for price”"
              />
              {pricePreview && <p className="field__hint">Shows as {pricePreview}</p>}
            </div>
            <Select label="Currency" value={form.currency} onChange={field('currency')} options={CURRENCIES} />
          </div>
          <label className="toggle">
            <input type="checkbox" checked={form.negotiable} onChange={(e) => set({ negotiable: e.target.checked })} />
            <span className="toggle__track" />
            Price is negotiable
          </label>
        </section>

        <section className="panel">
          <h2>Where it is</h2>
          <div className="grid-form">
            <Text label="City" value={form.city} onChange={field('city')} list="city-list" placeholder="Lahore" />
            <Text label="Country" value={form.country} onChange={field('country')} placeholder="Pakistan" />
            <Text label="Registered in" value={form.registeredIn} onChange={field('registeredIn')} list="city-list" placeholder="Islamabad or Unregistered" />
          </div>
          <datalist id="city-list">
            {CITIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </section>

        <section className="panel">
          <h2>Features</h2>
          <div className="chips chips--wrap">
            {FEATURES.map((f) => (
              <button
                key={f}
                type="button"
                className={`chip ${form.features.includes(f) ? 'is-on' : ''}`}
                aria-pressed={form.features.includes(f)}
                onClick={() => toggleFeature(f)}
              >
                {form.features.includes(f) && <Icon name="check" size={14} />}
                {f}
              </button>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>Description</h2>
          <div className="field">
            <label htmlFor="desc" className="sr-only">
              Description
            </label>
            <textarea
              id="desc"
              rows={5}
              value={form.description}
              onChange={(e) => set({ description: e.target.value })}
              placeholder="Ownership, service history, any work done, what makes this one worth a look."
            />
          </div>
        </section>

        <section className="panel">
          <h2>Listing</h2>
          <div className="grid-form">
            <Select label="Status" value={form.status} onChange={field('status')} options={STATUSES} />
          </div>
          <label className="toggle">
            <input type="checkbox" checked={form.featured} onChange={(e) => set({ featured: e.target.checked })} />
            <span className="toggle__track" />
            Show in the home page picks
          </label>
        </section>

        <div className="savebar">
          <button type="button" className="btn btn--quiet" onClick={cancel}>
            Cancel
          </button>
          <button type="submit" className="btn btn--dark" disabled={saving || uploading}>
            {saving ? 'Saving…' : uploading ? 'Uploading photos…' : isNew ? 'Add to stock' : 'Save changes'}
          </button>
        </div>
      </form>
    </Page>
  );
}
