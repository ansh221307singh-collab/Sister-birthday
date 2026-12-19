import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Cross } from 'lucide-react';
import { EcgHeartbeat } from './EcgHeartbeat';
import { LottieEmblem } from './LottieEmblem';

interface IntroOverlayProps {
  portraitUrl: string;
  onEnter: () => void;
}

const TITLE_TEXT = 'Happy Birthday, Aakansha Yadav';

export const IntroOverlay: React.FC<IntroOverlayProps> = ({ portraitUrl, onEnter }) => {
  const [phase, setPhase] = useState<'loading' | 'reveal'>('loading');
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => setPhase('reveal'), 220);
    const t2 = window.setTimeout(() => setFlipped(true), 460);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-y-auto px-6 py-10"
      style={{
        background:
          'radial-gradient(circle at 22% 20%, rgba(159,117,216,0.28), transparent 44%), radial-gradient(circle at 78% 72%, rgba(232,155,184,0.26), transparent 48%), #0d0613',
      }}
    >
      {/* Subtle animated emblem behind cross */}
      <div className="relative flex flex-col items-center text-center">
        <div className="relative mb-5 flex items-center justify-center">
          <LottieEmblem size={88} className="opacity-85" />
          <motion.div
            initial={{ scale: 0.75, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="absolute flex h-11 w-11 items-center justify-center rounded-full border border-[#e89bb8]/45 bg-[#1b0e26]/90 text-[#f5c1d7] shadow-[0_0_28px_rgba(232,155,184,0.45)]"
          >
            <Cross className="h-5 w-5 fill-[#f29bc0]/30" />
          </motion.div>
        </div>

        {/* Progressive ECG Heartbeat Draw */}
        <div className="mb-6 w-[min(86vw,440px)]">
          <EcgHeartbeat height={48} loop={phase === 'reveal'} />
        </div>

        {/* 3D Card Flip Portrait Reveal */}
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative mb-7 h-[280px] w-[212px] cursor-pointer sm:h-[316px] sm:w-[240px]"
          style={{ perspective: '1200px' }}
          onClick={() => setFlipped((f) => !f)}
        >
          <motion.div
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="preserve-3d relative h-full w-full"
          >
            {/* Front Cover (Card Back before flip) */}
            <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-[#f0d2a8]/35 bg-gradient-to-br from-[#231231] via-[#34163d] to-[#1a0d26] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
              <div className="mb-3 h-12 w-12 rounded-full border border-[#f0d2a8]/45 bg-[#f0d2a8]/10 flex items-center justify-center font-display text-2xl italic text-[#f0d2a8]">
                A
              </div>
              <p className="font-display text-2xl italic text-[#faf4f7]">For My Sister</p>
              <p className="mt-1 font-display text-xl text-[#f2b3cb]">Aakansha Yadav</p>
              <p className="mt-2 font-mono text-[11px] text-[#e8d5e1]/60">Tap to reveal</p>
            </div>

            {/* Revealed Portrait */}
            <div
              className="backface-hidden absolute inset-0 overflow-hidden rounded-2xl border border-[#e89bb8]/45 bg-[#1b0e26] shadow-[0_28px_80px_rgba(232,155,184,0.22)]"
              style={{ transform: 'rotateY(180deg)' }}
            >
              <img
                src={portraitUrl}
                alt="Aakansha Yadav portrait"
                referrerPolicy="no-referrer"
                decoding="sync"
                fetchPriority="high"
                className="h-full w-full object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0e0714]/85 via-[#0e0714]/30 to-transparent" />
            </div>
          </motion.div>
        </motion.div>

        {/* Letter-by-Letter Editorial Title Reveal */}
        <h1 className="font-display max-w-3xl text-[clamp(2rem,4.6vw,3.75rem)] font-medium leading-[1.08] tracking-tight text-[#faf4f7]">
          {TITLE_TEXT.split('').map((char, idx) => (
            <motion.span
              key={`${char}-${idx}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                delay: 0.14 + idx * 0.015,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={char === ' ' ? 'inline' : 'inline-block'}
            >
              {char === ' ' ? '\u00A0' : char}
            </motion.span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.38 }}
          className="mt-3 max-w-md text-sm leading-relaxed text-[#e8d5e1]/80 sm:text-base"
        >
          To my wonderful sister — wishing you the happiest birthday filled with laughter, success, and endless joy. With love, your brother Abhay Yadav.
        </motion.p>

        {/* Glowing Entrance CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.5 }}
          className="mt-8"
        >
          <div className="luxe-gradient-border rounded-full p-[1px] shadow-[0_0_38px_rgba(232,155,184,0.35)]">
            <button
              type="button"
              onClick={onEnter}
              className="luxe-button-shimmer group relative flex items-center gap-2.5 overflow-hidden rounded-full bg-[#1a0d25] px-8 py-3.5 text-sm font-medium tracking-wide text-[#faf4f7] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#241234] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Begin the Celebration</span>
              <ArrowRight className="h-4 w-4 text-[#f29bc0] transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};
