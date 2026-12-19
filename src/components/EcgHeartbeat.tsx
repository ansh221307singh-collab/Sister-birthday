import React, { useId } from 'react';
import { motion } from 'framer-motion';

interface EcgHeartbeatProps {
  className?: string;
  height?: number;
  loop?: boolean;
  pulseScale?: number;
  tone?: 'dark' | 'light';
}

const ECG_PATH =
  'M0,50 L180,50 L205,50 L220,34 L235,50 L255,50 L270,62 L288,8 L308,88 L325,50 L355,50 L378,28 L402,50 L560,50 L585,50 L600,34 L615,50 L635,50 L650,62 L668,8 L688,88 L705,50 L735,50 L758,28 L782,50 L1000,50';

export const EcgHeartbeat: React.FC<EcgHeartbeatProps> = ({
  className = '',
  height = 68,
  loop = true,
  pulseScale = 1,
  tone = 'dark',
}) => {
  const id = useId().replace(/:/g, '');
  const strokeMain = tone === 'light' ? '#b33c6f' : '#f29bc0';
  const strokeGlow = tone === 'light' ? '#d47fa3' : '#9f75d8';

  return (
    <div className={`relative w-full overflow-hidden ${className}`} style={{ height }} aria-hidden="true">
      <svg
        viewBox="0 0 1000 100"
        preserveAspectRatio="none"
        className="h-full w-full"
        style={{
          transform: `scaleY(${Math.min(1.55, Math.max(0.85, pulseScale))})`,
          transition: 'transform 120ms ease-out',
        }}
      >
        <defs>
          <linearGradient id={`ecg-grad-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={strokeMain} stopOpacity="0" />
            <stop offset="18%" stopColor={strokeMain} stopOpacity="0.9" />
            <stop offset="50%" stopColor={tone === 'light' ? '#6a2f82' : '#f7cce0'} stopOpacity="1" />
            <stop offset="82%" stopColor={strokeGlow} stopOpacity="0.9" />
            <stop offset="100%" stopColor={strokeGlow} stopOpacity="0" />
          </linearGradient>
          <filter id={`ecg-blur-${id}`} x="-10%" y="-40%" width="120%" height="180%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle resting baseline */}
        <path
          d={ECG_PATH}
          fill="none"
          stroke={tone === 'light' ? 'rgba(179,60,111,0.14)' : 'rgba(232,155,184,0.16)'}
          strokeWidth="1.5"
        />

        {/* Animated glowing heartbeat stroke */}
        {loop ? (
          <path
            d={ECG_PATH}
            fill="none"
            stroke={`url(#ecg-grad-${id})`}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={`url(#ecg-blur-${id})`}
            className="animate-ecg-loop"
          />
        ) : (
          <motion.path
            d={ECG_PATH}
            fill="none"
            stroke={`url(#ecg-grad-${id})`}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={`url(#ecg-blur-${id})`}
            initial={{ pathLength: 0, opacity: 0.25 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1.9, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
      </svg>
    </div>
  );
};
