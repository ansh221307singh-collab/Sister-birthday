import React, { useMemo } from 'react';

interface AmbientLayerProps {
  butterfliesCount?: number;
  particlesCount?: number;
}

const ButterflySvg: React.FC<{ color: string; glow: string }> = ({ color, glow }) => (
  <svg width="34" height="28" viewBox="0 0 34 28" className="overflow-visible" style={{ filter: `drop-shadow(0 0 6px ${glow})` }}>
    <g className="animate-wing-left">
      <path d="M17 14 C10 2, 1 4, 4 13 C0 18, 8 25, 17 16 Z" fill={color} fillOpacity="0.78" />
    </g>
    <g className="animate-wing-right">
      <path d="M17 14 C24 2, 33 4, 30 13 C34 18, 26 25, 17 16 Z" fill={color} fillOpacity="0.78" />
    </g>
    <ellipse cx="17" cy="14" rx="1.2" ry="5.5" fill="#f0d2a8" opacity="0.9" />
  </svg>
);

export const AmbientLayer: React.FC<AmbientLayerProps> = ({ butterfliesCount = 3, particlesCount = 16 }) => {
  const particles = useMemo(
    () =>
      Array.from({ length: particlesCount }).map((_, i) => ({
        id: i,
        left: `${(i * 37 + 11) % 96}%`,
        top: `${(i * 53 + 17) % 94}%`,
        size: 2 + (i % 3) * 1.6,
        color: i % 3 === 0 ? '#e89bb8' : i % 3 === 1 ? '#b284eb' : '#f0d2a8',
        delay: `${(i * 0.85) % 8}s`,
        duration: `${7 + (i % 5) * 2.1}s`,
        driftX: `${(i % 2 === 0 ? 1 : -1) * (16 + (i % 4) * 10)}px`,
        driftR: `${(i % 2 === 0 ? 1 : -1) * (10 + (i % 3) * 8)}deg`,
      })),
    [particlesCount],
  );

  const butterflies = useMemo(
    () =>
      Array.from({ length: butterfliesCount }).map((_, i) => ({
        id: i,
        top: `${20 + i * 24}%`,
        delay: `${i * 5.2}s`,
        duration: `${16 + i * 4.5}s`,
        color: i % 2 === 0 ? '#f2a8c6' : '#c09bf2',
        glow: i % 2 === 0 ? 'rgba(242,168,198,0.65)' : 'rgba(192,155,242,0.6)',
      })),
    [butterfliesCount],
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden="true">
      {/* Floating soft pink & purple particles */}
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full opacity-0"
          style={
            {
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              boxShadow: `0 0 ${p.size * 3}px ${p.color}`,
              animation: `floatDriftSlow ${p.duration} ease-in-out ${p.delay} infinite`,
              '--drift-x': p.driftX,
              '--drift-r': p.driftR,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Gliding delicate butterflies (hidden on small screens to keep mobile lightweight) */}
      <div className="hidden sm:block">
        {butterflies.map((b) => (
          <div
            key={b.id}
            className="absolute -left-12 opacity-0"
            style={{
              top: b.top,
              animation: `butterflyGlide ${b.duration} linear ${b.delay} infinite`,
            }}
          >
            <ButterflySvg color={b.color} glow={b.glow} />
          </div>
        ))}
      </div>
    </div>
  );
};
