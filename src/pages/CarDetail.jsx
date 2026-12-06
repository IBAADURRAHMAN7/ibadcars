import { Link, useNavigate, useParams } from 'react-router-dom';
import Page from '../components/Page';
import Gallery from '../components/Gallery';
import Icon from '../components/Icon';
import Spinner from '../components/Spinner';
import StatusBadge from '../components/StatusBadge';
import CarCard from '../components/CarCard';
import { useCars } from '../context/CarsContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { carFullTitle, formatCC, formatKm, formatPrice, timeAgo } from '../lib/format';
import { site } from '../config/site';

export default function CarDetail() {
  const { id } = useParams();
  const { cars, loading } = useCars();
  const { isAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const car = cars.find((c) => c.id === id);

  if (loading) return <Spinner label="Loading car" />;
  if (!car) {
    return (
      <Page title="Car not found" className="narrow">
        <div className="empty">
          <h1>This car isn&rsquo;t listed any more</h1>
          <p>It may have been sold or removed. Everything that&rsquo;s still for sale is in the stock list.</p>
          <Link to="/stock" className="btn btn--dark">
            Browse stock
          </Link>
        </div>
      </Page>
    );
  }

  const title = carFullTitle(car);
  const url = window.location.href;
  const price = formatPrice(car.price, car.currency);
  const waText = encodeURIComponent(`Hi, I'm interested in the ${title} listed at ${price}.\n${url}`);
  const waLink = `https://wa.me/${site.whatsapp}?text=${waText}`;
  const telLink = `tel:${site.phone.replace(/\s/g, '')}`;

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title, text: `${title}, ${price}`, url });
      else {
        await navigator.clipboard.writeText(url);
        toast('Link copied');
      }
    } catch {
      /* share sheet dismissed */
    }
  };

  const specs = [
    ['Year', car.year, 'calendar'],
    ['Mileage', formatKm(car.mileage), 'gauge'],
    ['Fuel', car.fuel, 'fuel'],
    ['Transmission', car.transmission, 'gear'],
    ['Engine', formatCC(car.engineCC), 'engine'],
    ['Body type', car.bodyType],
    ['Colour', car.color],
    ['Assembly', car.assembly],
    ['Condition', car.condition],
    ['Registered in', car.registeredIn],
    ['Location', [car.city, car.country].filter(Boolean).join(', '), 'pin'],
  ].filter(([, v]) => v && v !== '—');

  const similar = cars
    .filter((c) => c.id !== car.id && c.status !== 'sold' && (c.make === car.make || c.bodyType === car.bodyType))
    .slice(0, 4);

  return (
    <Page title={`${title} – ${site.name}`} className="detail">
      <div className="detail__top">
        <button type="button" className="icon-btn icon-btn--soft" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/stock'))} aria-label="Back">
          <Icon name="left" />
        </button>
        <div className="detail__top-actions">
          {isAdmin && (
            <Link to={`/admin/cars/${car.id}/edit`} className="btn btn--outline btn--sm">
              <Icon name="edit" size={16} /> Edit
            </Link>
          )}
          <button type="button" className="icon-btn icon-btn--soft" onClick={share} aria-label="Share this car">
            <Icon name="share" />
          </button>
        </div>
      </div>

      <div className="detail__layout">
        <div className="detail__media">
          <Gallery car={car} alt={title} />
        </div>

        <div className="detail__info">
          <div className="detail__heading">
            <StatusBadge status={car.status} />
            <h1>
              {car.make} {car.model}
            </h1>
            <p className="detail__variant">
              {[car.year, car.variant].filter(Boolean).join(' ')}
            </p>
          </div>
          <p className="detail__price">{price}</p>
          {car.negotiable && car.status !== 'sold' && <p className="muted">Price is negotiable</p>}

          <div className="detail__cta">
            <a className="btn btn--wa" href={waLink} target="_blank" rel="noreferrer">
              <Icon name="whatsapp" size={20} /> Message on WhatsApp
            </a>
            <a className="btn btn--outline" href={telLink}>
              <Icon name="phone" size={18} /> Call {site.phone}
            </a>
          </div>

          <dl className="specs">
            {specs.map(([k, v, icon]) => (
              <div key={k} className="specs__row">
                <dt>
                  {icon && <Icon name={icon} size={16} />}
                  {k}
                </dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          {car.features?.length > 0 && (
            <section className="detail__block">
              <h2>Features</h2>
              <ul className="features">
                {car.features.map((f) => (
                  <li key={f}>
                    <Icon name="check" size={16} /> {f}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {car.description && (
            <section className="detail__block">
              <h2>From the seller</h2>
              <p className="detail__desc">{car.description}</p>
            </section>
          )}
          <p className="muted small">Listed {timeAgo(car.createdAt)}</p>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="section">
          <div className="section__head">
            <h2>You might also like</h2>
          </div>
          <div className="rail">
            {similar.map((c) => (
              <div className="rail__item" key={c.id}>
                <CarCard car={c} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Thumb-reachable contact bar on phones */}
      <div className="contact-bar">
        <div className="contact-bar__price">
          <span>{price}</span>
          <small>{car.make} {car.model}</small>
        </div>
        <a className="icon-btn icon-btn--outline" href={telLink} aria-label={`Call ${site.phone}`}>
          <Icon name="phone" />
        </a>
        <a className="btn btn--wa" href={waLink} target="_blank" rel="noreferrer">
          <Icon name="whatsapp" size={20} /> WhatsApp
        </a>
      </div>
    </Page>
  );
}
