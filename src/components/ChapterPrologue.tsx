import React, { Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Heart, Sparkles } from 'lucide-react';
import { EcgHeartbeat } from './EcgHeartbeat';
import { TiltCard } from './TiltCard';

const ThreeHeroScene = lazy(() =>
  import('./ThreeHeroScene').then((m) => ({ default: m.ThreeHeroScene })),
);

interface ChapterPrologueProps {
  portraitUrl: string;
  heroActive: boolean;
  onGoCelebration: () => void;
}

const TRIBUTES = [
  {
    index: '01.',
    title: 'My Biggest Blessing',
    body: 'Growing up with you as my sister has been one of life’s greatest gifts. No matter how busy life gets, you always bring warmth and comfort to everyone around you.',
  },
  {
    index: '02.',
    title: 'Strength & Kindness',
    body: 'I am endlessly proud of the person you are becoming. You face every challenge with courage, keep a gentle heart, and still fill our home with laughter.',
  },
  {
    index: '03.',
    title: 'My Wish for You',
    body: 'May this new year bring you good health, big achievements, peaceful days, and every happiness your heart deserves. Your brother is always cheering for you.',
  },
];

export const ChapterPrologue: React.FC<ChapterPrologueProps> = ({
  portraitUrl,
  heroActive,
  onGoCelebration,
}) => {
  return (
    <div className="relative">
      {/* Full-bleed WebGL Hero Stage */}
      <section className="relative min-h-[calc(100vh-76px)] overflow-hidden">
        {heroActive && (
          <Suspense fallback={null}>
            <ThreeHeroScene />
          </Suspense>
        )}

        {/* Subtle ambient vignette so typography holds 4.5:1+ contrast */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 22% 48%, rgba(14,7,20,0.82) 0%, rgba(14,7,20,0.34) 55%, rgba(14,7,20,0.68) 100%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto grid min-h-[calc(100vh-76px)] max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-12 lg:px-10 lg:py-20">
          {/* Left Typographic Hero */}
          <div className="lg:col-span-7">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="font-sans text-xs tracking-wide text-[#f0d2a8]"
            >
              <span>Chapter One</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>The Prologue</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>20 December 2026</span>
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 font-display text-[clamp(2.85rem,5.4vw,5.1rem)] font-medium leading-[1.03] tracking-tight text-[#faf4f7]"
            >
              To My Dear Sister,
              <span className="block italic text-[#f2b3cb]">Aakansha Yadav</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 max-w-xl text-base leading-relaxed text-[#ecdce6]/82 sm:text-lg"
            >
              Happy Birthday, Aakansha! Today is all about celebrating your smile, your strength, and how lucky I am to call you my sister. Wishing you the brightest year ahead — with all my love, Abhay Yadav.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-9 flex flex-wrap items-center gap-5"
            >
              <div className="luxe-gradient-border rounded-full p-[1px] shadow-[0_0_32px_rgba(232,155,184,0.3)]">
                <button
                  type="button"
                  onClick={onGoCelebration}
                  className="luxe-button-shimmer group relative flex items-center gap-2.5 overflow-hidden rounded-full bg-[#1a0d25] px-7 py-3.5 text-sm font-medium text-[#faf4f7] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#271438] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Enter the Celebration</span>
                  <ArrowRight className="h-4 w-4 text-[#f29bc0] transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              </div>
              <a
                href="#dedication"
                className="text-sm font-medium text-[#e8d5e1]/80 underline-offset-4 transition hover:text-[#faf4f7] hover:underline whitespace-nowrap shrink-0"
              >
                Read Dedication
              </a>
            </motion.div>

            {/* Clean inline editorial ECG trace */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.85, delay: 0.32 }}
              className="mt-12 max-w-md"
            >
              <EcgHeartbeat height={44} />
            </motion.div>
          </div>

          {/* Right Framed 3D Tilt Portrait */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="flex justify-center lg:col-span-5 lg:justify-end"
          >
            <TiltCard className="w-full max-w-[360px] rounded-2xl border border-[#e89bb8]/30 bg-[#180d22] p-3 shadow-[0_32px_90px_rgba(0,0,0,0.62)]">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#241333]">
                <img
                  src={portraitUrl}
                  alt="Aakansha Yadav portrait"
                  referrerPolicy="no-referrer"
                  decoding="async"
                  fetchPriority="high"
                  className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0e0714]/90 via-[#0e0714]/35 to-transparent p-5">
                  <p className="font-display text-2xl italic text-[#faf4f7]">Aakansha Yadav</p>
                  <p className="mt-0.5 text-xs text-[#f0d2a8]/90">Happy Birthday · From Abhay Yadav</p>
                </div>
              </div>
            </TiltCard>
          </motion.div>
        </div>
      </section>

      {/* Scroll-triggered Editorial Dedication Band */}
      <section id="dedication" className="relative z-10 border-t border-[#e89bb8]/12 bg-[#12091b] py-24 sm:py-28">
        <div className="mx-auto max-w-6xl px-6 lg:px-10">
          <div className="flex flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55 }}
              className="flex items-center gap-2 text-xs text-[#f0d2a8]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Written for Today</span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 max-w-3xl font-display text-[clamp(2rem,3.6vw,3.3rem)] font-medium leading-[1.12] text-[#faf4f7]"
            >
              No matter where life takes us, you will always have a brother who is proud of you and wishing the very best for you every single day.
            </motion.h2>

            <div className="mt-10 w-full max-w-xl">
              <EcgHeartbeat height={52} loop={false} />
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
            {TRIBUTES.map((item, idx) => (
              <motion.div
                key={item.index}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.65, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                <TiltCard
                  maxTilt={5}
                  className="h-full rounded-2xl border border-[#e89bb8]/16 bg-[#1a0d26] p-7 shadow-[0_14px_40px_rgba(0,0,0,0.34)]"
                >
                  <p className="font-mono text-xs tabular-nums text-[#f0d2a8]">{item.index}</p>
                  <h3 className="mt-3 font-display text-2xl font-medium text-[#faf4f7]">{item.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#e8d5e1]/78">{item.body}</p>
                </TiltCard>
              </motion.div>
            ))}
          </div>

          <div className="mt-16 flex justify-center">
            <button
              type="button"
              onClick={onGoCelebration}
              className="group flex items-center gap-2.5 rounded-full border border-[#e89bb8]/40 bg-[#1f102c] px-7 py-3.5 text-sm font-medium text-[#faf4f7] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#e89bb8]/75 hover:bg-[#2a153a] cursor-pointer"
            >
              <Heart className="h-4 w-4 fill-[#f29bc0]/30 text-[#f29bc0]" />
              <span>Open Chapter Two: The Celebration</span>
              <ArrowRight className="h-4 w-4 text-[#f0d2a8] transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
