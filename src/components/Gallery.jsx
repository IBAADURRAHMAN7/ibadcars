import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Icon from './Icon';
import CarSilhouette from './CarSilhouette';

const variants = {
  enter: (dir) => ({ x: dir > 0 ? '60%' : '-60%', opacity: 0, scale: 0.98 }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (dir) => ({ x: dir > 0 ? '-60%' : '60%', opacity: 0, scale: 0.98 }),
};

function Slider({ images, index, dir, paginate, onOpen, alt, fit = 'cover' }) {
  const dragged = useRef(false);
  return (
    <div className={`slider slider--${fit}`}>
      <AnimatePresence initial={false} custom={dir}>
        <motion.img
          key={index}
          src={images[index].url}
          alt={`${alt}, photo ${index + 1} of ${images.length}`}
          custom={dir}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ x: { type: 'spring', stiffness: 320, damping: 34 }, opacity: { duration: 0.2 } }}
          drag={images.length > 1 ? 'x' : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.9}
          onDragStart={() => {
            dragged.current = true;
          }}
          onDragEnd={(_, { offset, velocity }) => {
            // Project the flick a little forward so a quick short swipe still counts.
            const swipe = offset.x + velocity.x * 0.2;
            if (swipe < -80) paginate(1);
            else if (swipe > 80) paginate(-1);
          }}
          onClick={() => {
            if (dragged.current) {
              dragged.current = false;
              return;
            }
            onOpen?.();
          }}
          draggable={false}
        />
      </AnimatePresence>
      {images.length > 1 && (
        <>
          <button type="button" className="slider__nav slider__nav--prev" onClick={() => paginate(-1)} aria-label="Previous photo">
            <Icon name="left" />
          </button>
          <button type="button" className="slider__nav slider__nav--next" onClick={() => paginate(1)} aria-label="Next photo">
            <Icon name="right" />
          </button>
          <span className="slider__counter">
            {index + 1} / {images.length}
          </span>
        </>
      )}
    </div>
  );
}

export default function Gallery({ car, alt }) {
  const images = car.images || [];
  const [[rawIndex, dir], setState] = useState([0, 0]);
  // Photos can be removed live while someone is viewing; never point past the end.
  const index = Math.min(rawIndex, Math.max(images.length - 1, 0));
  const [lightbox, setLightbox] = useState(false);

  const paginate = useCallback(
    (step) => setState(([i]) => [(i + step + images.length) % images.length, step]),
    [images.length],
  );
  const goTo = (i) => setState(([cur]) => [i, i > cur ? 1 : -1]);

  useEffect(() => {
    if (!lightbox) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightbox(false);
      if (e.key === 'ArrowRight') paginate(1);
      if (e.key === 'ArrowLeft') paginate(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightbox, paginate]);

  if (!images.length) {
    return (
      <div className="gallery gallery--empty">
        <CarSilhouette car={car} />
      </div>
    );
  }

  return (
    <div className="gallery">
      <Slider images={images} index={index} dir={dir} paginate={paginate} onOpen={() => setLightbox(true)} alt={alt} />
      {images.length > 1 && (
        <div className="gallery__thumbs" role="tablist" aria-label="Photos">
          {images.map((img, i) => (
            <button
              key={img.path || img.url}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Photo ${i + 1}`}
              className={`gallery__thumb ${i === index ? 'is-active' : ''}`}
              onClick={() => goTo(i)}
            >
              <img src={img.url} alt="" loading="lazy" draggable={false} />
            </button>
          ))}
        </div>
      )}

      {createPortal(
        <AnimatePresence>
          {lightbox && (
            <motion.div
              className="lightbox"
              role="dialog"
              aria-modal="true"
              aria-label="Photos"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <button type="button" className="lightbox__close" onClick={() => setLightbox(false)} aria-label="Close photos">
                <Icon name="x" size={24} />
              </button>
              <Slider images={images} index={index} dir={dir} paginate={paginate} alt={alt} fit="contain" />
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
}
