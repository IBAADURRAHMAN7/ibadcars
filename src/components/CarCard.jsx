import { Link } from 'react-router-dom';
import CarImage from './CarImage';
import StatusBadge from './StatusBadge';
import Icon from './Icon';
import { carTitle, formatKm, formatPrice } from '../lib/format';

export default function CarCard({ car }) {
  const photoCount = car.images?.length || 0;
  return (
    <article className={`car-card ${car.status === 'sold' ? 'is-sold' : ''}`}>
      <Link to={`/cars/${car.id}`} className="car-card__link">
        <div className="car-card__media">
          <CarImage car={car} />
          <span className="car-card__year">{car.year}</span>
          {car.status !== 'available' && (
            <span className="car-card__badge">
              <StatusBadge status={car.status} />
            </span>
          )}
          {photoCount > 1 && (
            <span className="car-card__count">
              <Icon name="image" size={14} /> {photoCount}
            </span>
          )}
        </div>
        <div className="car-card__body">
          <h3 className="car-card__title">{carTitle(car)}</h3>
          {car.variant && <p className="car-card__variant">{car.variant}</p>}
          <p className="car-card__price">{formatPrice(car.price, car.currency)}</p>
          <ul className="car-card__specs">
            <li>
              <Icon name="gauge" size={15} />
              {formatKm(car.mileage)}
            </li>
            <li>
              <Icon name="fuel" size={15} />
              {car.fuel || '—'}
            </li>
            <li>
              <Icon name="gear" size={15} />
              {car.transmission || '—'}
            </li>
          </ul>
          {car.city && (
            <p className="car-card__city">
              <Icon name="pin" size={14} />
              {car.city}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}
