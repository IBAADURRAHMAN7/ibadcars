import { useState } from 'react';
import CarSilhouette from './CarSilhouette';

export default function CarImage({ car, src, alt, className = '', eager = false }) {
  const url = src ?? car?.images?.[0]?.url;
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!url || failed) return <CarSilhouette car={car} className={className} />;
  return (
    <img
      src={url}
      alt={alt || `${car?.year || ''} ${car?.make || ''} ${car?.model || ''}`.trim()}
      className={`car-img ${loaded ? 'is-loaded' : ''} ${className}`}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
    />
  );
}
