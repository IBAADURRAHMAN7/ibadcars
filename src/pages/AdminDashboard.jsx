import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Page from '../components/Page';
import Icon from '../components/Icon';
import CarImage from '../components/CarImage';
import ConfirmDialog from '../components/ConfirmDialog';
import Spinner from '../components/Spinner';
import { useCars } from '../context/CarsContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { deleteCar, updateCarFields } from '../lib/cars';
import { isFirebaseConfigured } from '../lib/firebase';
import { carFullTitle, formatPrice } from '../lib/format';
import { STATUSES } from '../data/options';
import { site } from '../config/site';

export default function AdminDashboard() {
  const { cars, loading } = useCars();
  const { user, logout } = useAuth();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const counts = useMemo(() => {
    const c = { available: 0, reserved: 0, sold: 0 };
    cars.forEach((car) => (c[car.status] = (c[car.status] || 0) + 1));
    return c;
  }, [cars]);

  // Only sum cars priced in the showroom's own currency, so the total means something.
  const stockValue = cars
    .filter((c) => c.status !== 'sold' && c.currency === site.currency && c.price)
    .reduce((s, c) => s + c.price, 0);

  const list = cars.filter((c) => {
    if (status && c.status !== status) return false;
    if (!q.trim()) return true;
    return carFullTitle(c).toLowerCase().includes(q.trim().toLowerCase());
  });

  const guard = () => {
    if (!isFirebaseConfigured) {
      toast('Demo mode: changes aren’t saved. Connect Firebase to manage real stock.', 'error');
      return false;
    }
    return true;
  };

  const setField = async (car, fields, message) => {
    if (!guard()) return;
    try {
      await updateCarFields(car.id, fields);
      toast(message);
    } catch (e) {
      toast(`Couldn't update: ${e.message}`, 'error');
    }
  };

  const confirmDelete = async () => {
    if (!guard()) return setToDelete(null);
    setDeleting(true);
    try {
      await deleteCar(toDelete);
      toast('Car deleted');
      setToDelete(null);
    } catch (e) {
      toast(`Couldn't delete: ${e.message}`, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Page title={`Garage – ${site.name}`} className="admin">
      <div className="admin__head">
        <div>
          <h1>Your garage</h1>
          <p className="muted">{user ? `Signed in as ${user.email}` : 'Demo mode, nothing is saved'}</p>
        </div>
        <div className="admin__head-actions">
          {user && (
            <button type="button" className="btn btn--quiet" onClick={logout}>
              <Icon name="logout" size={18} /> Sign out
            </button>
          )}
          <Link to="/admin/cars/new" className="btn btn--dark">
            <Icon name="plus" size={18} /> Add a car
          </Link>
        </div>
      </div>

      <dl className="stats">
        <div>
          <dt>For sale</dt>
          <dd>{counts.available}</dd>
        </div>
        <div>
          <dt>Reserved</dt>
          <dd>{counts.reserved}</dd>
        </div>
        <div>
          <dt>Sold</dt>
          <dd>{counts.sold}</dd>
        </div>
        <div>
          <dt>Stock value</dt>
          <dd>{stockValue ? formatPrice(stockValue, site.currency) : '—'}</dd>
        </div>
      </dl>

      <div className="admin__toolbar">
        <label className="search">
          <Icon name="search" size={18} />
          <input type="search" placeholder="Find a car" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Find a car" />
        </label>
        <div className="segmented" role="tablist" aria-label="Filter by status">
          {[{ value: '', label: 'All' }, ...STATUSES].map((s) => (
            <button key={s.value || 'all'} type="button" role="tab" aria-selected={status === s.value} onClick={() => setStatus(s.value)}>
              {status === s.value && <motion.span layoutId="admin-pill" className="segmented__pill" />}
              <span>{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading your cars" />
      ) : cars.length === 0 ? (
        <div className="empty">
          <h2>Your garage is empty</h2>
          <p>Add your first car with photos, price and specs. It appears in the stock list as soon as you save.</p>
          <Link to="/admin/cars/new" className="btn btn--dark">
            <Icon name="plus" size={18} /> Add a car
          </Link>
        </div>
      ) : (
        <ul className="admin-list">
          <AnimatePresence initial={false}>
            {list.map((car) => (
              <motion.li key={car.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -30 }} className="admin-row">
                <Link to={`/cars/${car.id}`} className="admin-row__thumb">
                  <CarImage car={car} />
                </Link>
                <div className="admin-row__main">
                  <Link to={`/cars/${car.id}`} className="admin-row__title">
                    {carFullTitle(car)}
                  </Link>
                  <p className="admin-row__meta">
                    {formatPrice(car.price, car.currency)}
                    <span>{car.images?.length || 0} photos</span>
                  </p>
                </div>
                <select
                  className={`status-select status-select--${car.status}`}
                  value={car.status}
                  onChange={(e) =>
                    setField(car, { status: e.target.value }, `Marked as ${STATUSES.find((s) => s.value === e.target.value).label.toLowerCase()}`)
                  }
                  aria-label={`Status of ${carFullTitle(car)}`}
                >
                  {STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <div className="admin-row__actions">
                  <button
                    type="button"
                    className={`icon-btn ${car.featured ? 'is-starred' : ''}`}
                    aria-pressed={Boolean(car.featured)}
                    aria-label={car.featured ? 'Remove from home page picks' : 'Pick for the home page'}
                    title={car.featured ? 'Remove from home page picks' : 'Pick for the home page'}
                    onClick={() => setField(car, { featured: !car.featured }, car.featured ? 'Removed from picks' : 'Added to home page picks')}
                  >
                    <Icon name="star" />
                  </button>
                  <Link to={`/admin/cars/${car.id}/edit`} className="icon-btn" aria-label="Edit car" title="Edit">
                    <Icon name="edit" />
                  </Link>
                  <button type="button" className="icon-btn icon-btn--danger" aria-label="Delete car" title="Delete" onClick={() => setToDelete(car)}>
                    <Icon name="trash" />
                  </button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
          {list.length === 0 && <li className="muted admin-list__none">No cars match.</li>}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete the ${toDelete ? carFullTitle(toDelete) : ''}?`}
        body="The listing and all its photos are removed for good. To keep it on the site as sold, change its status to Sold instead."
        confirmLabel="Delete car"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </Page>
  );
}
