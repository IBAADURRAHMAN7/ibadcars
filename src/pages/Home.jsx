import { Link } from 'react-router-dom';
import Page from '../components/Page';
import Hero from '../components/Hero';
import CarCard from '../components/CarCard';
import { useCars } from '../context/CarsContext';
import { tally } from '../lib/filters';
import { site } from '../config/site';

export default function Home() {
  const { cars, loading } = useCars();
  const inStock = cars.filter((c) => c.status !== 'sold');
  const available = cars.filter((c) => c.status === 'available');
  const featured = available.filter((c) => c.featured);
  const showcase = (featured.length ? featured : available).slice(0, 8);
  const makes = tally(inStock, 'make');
  const bodies = tally(inStock, 'bodyType');

  return (
    <Page title={`${site.name} – cars in stock`} className="home">
      <Hero availableCount={available.length} loading={loading} />

      {showcase.length > 0 && (
        <section className="section">
          <div className="section__head">
            <h2>{featured.length ? 'Picked for this week' : 'Latest arrivals'}</h2>
            <Link to="/stock" className="link">
              See all {inStock.length}
            </Link>
          </div>
          <div className="rail">
            {showcase.map((car) => (
              <div className="rail__item" key={car.id}>
                <CarCard car={car} />
              </div>
            ))}
          </div>
        </section>
      )}

      {makes.length > 0 && (
        <section className="section">
          <div className="section__head">
            <h2>Browse by make</h2>
          </div>
          <div className="chips chips--wrap">
            {makes.map(([make, count]) => (
              <Link key={make} to={`/stock?make=${encodeURIComponent(make)}`} className="chip chip--link">
                {make}
                <span className="chip__count">{count}</span>
              </Link>
            ))}
          </div>
          {bodies.length > 1 && (
            <div className="chips chips--wrap chips--spaced">
              {bodies.map(([body, count]) => (
                <Link key={body} to={`/stock?body=${encodeURIComponent(body)}`} className="chip chip--link chip--quiet">
                  {body}
                  <span className="chip__count">{count}</span>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="section steps">
        <div className="section__head">
          <h2>How buying works</h2>
        </div>
        <ol className="steps__list">
          <li>
            <h3>Message us about a car</h3>
            <p>Every listing has a WhatsApp button that sends us the car&rsquo;s details, so we know which one you mean.</p>
          </li>
          <li>
            <h3>See it and drive it</h3>
            <p>Bring a mechanic if you like. We&rsquo;ll show the documents, service history and the car itself.</p>
          </li>
          <li>
            <h3>Transfer and take the keys</h3>
            <p>We handle the paperwork and the transfer with you, then the car is yours.</p>
          </li>
        </ol>
      </section>
    </Page>
  );
}
