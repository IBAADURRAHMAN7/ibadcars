import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Icon from './Icon';
import { site } from '../config/site';
import { useReducedMotion } from '../hooks/useReducedMotion';

const HeroScene = lazy(() => import('./three/HeroScene'));

const PAINTS = [
  { name: 'Livery blue', hex: '#8EC5E8' },
  { name: 'Signal orange', hex: '#F26B1D' },
  { name: 'Racing red', hex: '#A4161A' },
  { name: 'Pearl', hex: '#ECEAE4' },
  { name: 'Gunmetal', hex: '#3A4048' },
  { name: 'British green', hex: '#1F4D3A' },
];

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function Hero({ availableCount, loading }) {
  const [paint, setPaint] = useState(PAINTS[0]);
  const [visible, setVisible] = useState(true);
  const [touched, setTouched] = useState(false);
  const [hasGL] = useState(webglAvailable);
  const stage = useRef(null);
  const reducedMotion = useReducedMotion();

  // Stop rendering when the hero scrolls out of view to save battery on phones.
  useEffect(() => {
    if (!stage.current) return undefined;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.02 });
    io.observe(stage.current);
    return () => io.disconnect();
  }, []);

  const headline = loading
    ? 'Opening the garage'
    : availableCount === 1
      ? 'One car in the garage today.'
      : `${availableCount} cars in the garage today.`;

  return (
    <section className="hero">
      <div className="hero__stage" ref={stage}>
        {hasGL ? (
          <Suspense fallback={<div className="hero__loading" aria-hidden="true" />}>
            <HeroScene
              paint={paint.hex}
              active={visible}
              reducedMotion={reducedMotion}
              modelUrl={site.carModelUrl}
              onInteract={() => setTouched(true)}
            />
          </Suspense>
        ) : (
          <div className="hero__loading" />
        )}
        <AnimatePresence>
          {hasGL && !touched && (
            <motion.p
              className="hero__hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: reducedMotion ? 0 : 2.6 } }}
              exit={{ opacity: 0 }}
            >
              <Icon name="hand" size={16} /> Drag to turn the car
            </motion.p>
          )}
        </AnimatePresence>
        {hasGL && (
          <div className="hero__paints" role="radiogroup" aria-label="Paint colour">
            <span className="hero__paint-name">{paint.name}</span>
            <div className="hero__swatches">
              {PAINTS.map((p) => (
                <button
                  key={p.hex}
                  type="button"
                  role="radio"
                  aria-checked={p.hex === paint.hex}
                  aria-label={p.name}
                  className={`swatch ${p.hex === paint.hex ? 'is-active' : ''}`}
                  style={{ '--swatch': p.hex }}
                  onClick={() => setPaint(p)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="hero__copy">
        <motion.h1
          className="hero__title"
          key={headline}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: reducedMotion ? 0 : 1.4, ease: [0.2, 0.7, 0.2, 1] }}
        >
          {headline}
        </motion.h1>
        <p className="hero__sub">
          Photographed, priced and ready to view in {site.address}. Message us on WhatsApp and we&rsquo;ll book a
          test drive.
        </p>
        <div className="hero__actions">
          <Link to="/stock" className="btn btn--light">
            Browse stock
          </Link>
          <a className="btn btn--ghost-light" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer">
            <Icon name="whatsapp" size={18} /> WhatsApp us
          </a>
        </div>
      </div>
    </section>
  );
}
