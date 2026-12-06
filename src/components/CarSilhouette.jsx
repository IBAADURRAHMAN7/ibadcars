import { colorHex } from '../data/options';

// Shown in place of a photo: a side profile painted in the car's own colour.
export default function CarSilhouette({ car, className = '' }) {
  const paint = colorHex(car?.color);
  return (
    <div className={`silhouette ${className}`}>
      <svg viewBox="0 0 400 170" role="img" aria-label={`${car?.make || 'Car'} ${car?.model || ''}, no photo yet`}>
        <ellipse cx="200" cy="150" rx="170" ry="8" fill="rgba(26,36,51,.18)" />
        <path
          d="M28 128 Q22 110 26 92 Q30 74 56 70 L104 66 Q140 34 196 30 Q250 28 292 54 L338 62 Q372 68 376 96 Q378 118 370 128 L326 128 A34 34 0 0 0 258 128 L142 128 A34 34 0 0 0 74 128 Z"
          fill={paint}
          stroke="rgba(26,36,51,.28)"
          strokeWidth="1.5"
        />
        <path d="M118 66 Q148 42 196 39 Q240 38 272 58 Z" fill="rgba(14,20,30,.78)" />
        <circle cx="108" cy="128" r="26" fill="#1a1d22" />
        <circle cx="108" cy="128" r="14" fill="#c9ced3" />
        <circle cx="292" cy="128" r="26" fill="#1a1d22" />
        <circle cx="292" cy="128" r="14" fill="#c9ced3" />
      </svg>
    </div>
  );
}
