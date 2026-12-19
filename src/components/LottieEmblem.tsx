import React from 'react';

interface LottieEmblemProps {
  className?: string;
  size?: number;
}

/**
 * Ultra-lightweight GPU-composited vector emblem replacing the heavy eval()-based
 * lottie-web player runtime (~300 kB saved, zero build warnings, instant mount).
 */
export const LottieEmblem: React.FC<LottieEmblemProps> = ({ className = '', size = 72 }) => {
  return (
    <div
      className={`pointer-events-none select-none flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 120" className="h-full w-full overflow-visible">
        <circle
          cx="60"
          cy="60"
          r="44"
          fill="none"
          stroke="#e89bb8"
          strokeWidth="2"
          className="origin-center animate-soft-glow"
        />
        <g className="origin-center animate-[spin_10s_linear_infinite]">
          <path
            d="M60 26 L69 51 L94 60 L69 69 L60 94 L51 69 L26 60 L51 51 Z"
            fill="none"
            stroke="#9f75d8"
            strokeWidth="1.5"
            opacity="0.75"
          />
        </g>
        <g className="origin-center animate-[spin_14s_linear_infinite_reverse]">
          <path
            d="M60 34 L66 54 L86 60 L66 66 L60 86 L54 66 L34 60 L54 54 Z"
            fill="#f0d2a8"
            fillOpacity="0.82"
          />
        </g>
      </svg>
    </div>
  );
};
