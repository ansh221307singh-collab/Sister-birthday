import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Flame, Gift, Heart, Sparkles } from 'lucide-react';
import { GalleryItem } from '../types';
import { soundEngine } from '../utils/soundEngine';
import { EcgHeartbeat } from './EcgHeartbeat';
import { FireworksCanvas } from './FireworksCanvas';
import { PartyConfirmation } from './PartyConfirmation';
import { ThreeGiftScene } from './ThreeGiftScene';

interface ChapterPrescriptionFinaleProps {
  portraitUrl: string;
  gallery: GalleryItem[];
}

const PRESCRIPTION_LINES = [
  {
    compound: 'Unhurried Mornings',
    dosage: '1 full day',
    schedule: 'Zero alarms, warm coffee first',
  },
  {
    compound: 'Genuine Laughter',
    dosage: 'Unlimited',
    schedule: 'Daily, ideally surrounded by loved ones',
  },
  {
    compound: 'Self-Pride & Rest',
    dosage: '100% dose',
    schedule: 'Because you always work hard and deserve peace',
  },
  {
    compound: 'Quiet Wonder & Travel',
    dosage: '4+ escapes',
    schedule: 'Spread gracefully across the year ahead',
  },
];

export const ChapterPrescriptionFinale: React.FC<ChapterPrescriptionFinaleProps> = ({
  portraitUrl,
  gallery,
}) => {
  const [giftOpened, setGiftOpened] = useState(false);
  const [giftGate, setGiftGate] = useState<'idle' | 'denied' | 'ready'>('idle');
  const [shakeTick, setShakeTick] = useState(0);
  const gateTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (gateTimerRef.current) clearTimeout(gateTimerRef.current);
    };
  }, []);

  const triggerFinaleBurst = () => {
    const colors = ['#f29bc0', '#b789eb', '#f0d2a8', '#ffdae9'];
    confetti({
      particleCount: 120,
      spread: 110,
      origin: { y: 0.56 },
      colors,
      ticks: 260,
    });
    window.setTimeout(() => {
      confetti({ particleCount: 70, angle: 60, spread: 72, origin: { x: 0.1, y: 0.7 }, colors });
      confetti({ particleCount: 70, angle: 120, spread: 72, origin: { x: 0.9, y: 0.7 }, colors });
    }, 350);
    window.setTimeout(() => {
      confetti({ particleCount: 85, spread: 130, origin: { y: 0.42 }, colors });
    }, 950);
  };

  const handleOpenGift = () => {
    if (giftOpened) return;

    // First click: playfully deny and tell Aakansha to blow the candle first
    if (giftGate === 'idle') {
      setGiftGate('denied');
      setShakeTick((n) => n + 1);
      soundEngine.playGentleDeny();
      if (gateTimerRef.current) clearTimeout(gateTimerRef.current);
      gateTimerRef.current = window.setTimeout(() => {
        setGiftGate('ready');
      }, 2500);
      return;
    }

    // Ignore clicks during the 2.5s delay while message displays
    if (giftGate === 'denied') {
      setShakeTick((n) => n + 1);
      soundEngine.playGentleDeny();
      return;
    }

    // Second click after "Now click again": unwrap the grand finale!
    setGiftOpened(true);
    soundEngine.playGrandFinale();
    triggerFinaleBurst();
  };

  const collagePhotos = [
    { src: portraitUrl, label: 'Aakansha Yadav' },
    ...gallery.map((g) => ({ src: g.src, label: g.title })),
  ];

  return (
    <div className="relative overflow-hidden">
      <FireworksCanvas active={giftOpened} heartsBurst intensity="finale" />

      {/* Part 1: Warm Alabaster Medical Prescription Paper */}
      <section className="relative z-10 bg-[#f9f3ed] py-20 text-[#24122d] sm:py-28">
        <div className="mx-auto max-w-4xl px-6 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 36, rotate: -0.6 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-[#24122d]/14 bg-[#fffcfa] p-7 shadow-[0_28px_80px_rgba(36,18,45,0.12)] sm:p-12"
          >
            {/* Prescription Letterhead */}
            <div className="flex flex-col justify-between gap-4 border-b border-[#24122d]/14 pb-7 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#8d335c]">
                  Chapter Three · Birthday Prescription
                </p>
                <h1 className="mt-2 font-display text-4xl font-semibold text-[#24122d] sm:text-5xl">
                  Aakansha Yadav’s Birthday Wishes
                </h1>
              </div>
              <div className="text-left sm:text-right">
                <p className="font-mono text-xs tabular-nums text-[#24122d]/60">Date · 20 Dec 2026</p>
                <p className="font-mono text-xs tabular-nums text-[#24122d]/60">Refill · Infinite</p>
              </div>
            </div>

            {/* Rx Emblem & Patient Details */}
            <div className="mt-8 flex flex-wrap items-baseline justify-between gap-4">
              <div className="flex items-baseline gap-4">
                <span className="font-display text-6xl font-semibold italic leading-none text-[#8d335c]">
                  Rx
                </span>
                <div>
                  <p className="text-xs text-[#24122d]/58">Prescribed Exclusively For</p>
                  <p className="font-display text-2xl font-medium text-[#24122d]">
                    Aakansha Yadav
                  </p>
                </div>
              </div>
              <p className="font-mono text-xs text-[#24122d]/65">
                Diagnosis · Unmatched Grace &amp; Kindness
              </p>
            </div>

            {/* Clean Dosage Table */}
            <div className="mt-8 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#24122d]/12 font-mono text-[11px] uppercase tracking-wider text-[#24122d]/55">
                    <th className="py-3 pr-4 font-medium">Remedy</th>
                    <th className="py-3 pr-4 font-medium">Dosage</th>
                    <th className="py-3 font-medium">Directions</th>
                  </tr>
                </thead>
                <tbody>
                  {PRESCRIPTION_LINES.map((row) => (
                    <tr key={row.compound} className="border-b border-[#24122d]/8">
                      <td className="py-4 pr-4 font-display text-xl font-medium text-[#24122d]">
                        {row.compound}
                      </td>
                      <td className="py-4 pr-4 font-mono text-xs tabular-nums text-[#8d335c]">
                        {row.dosage}
                      </td>
                      <td className="py-4 text-sm text-[#24122d]/76">{row.schedule}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Light-mode ECG Strip */}
            <div className="my-8">
              <EcgHeartbeat height={40} tone="light" loop={false} />
            </div>

            {/* Signature */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <p className="max-w-md text-sm italic leading-relaxed text-[#24122d]/74">
                “Happy Birthday, dear sister! May you always stay healthy, keep smiling, and achieve every single dream you set your heart on. Remember, your brother is always right beside you.”
              </p>
              <div className="text-left sm:text-right">
                <p className="font-display text-3xl italic text-[#8d335c]">Abhay Yadav</p>
                <p className="font-mono text-[11px] text-[#24122d]/55">Your loving brother</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Part 2: Grand Finale 3D Gift Box & Photo Collage Reveal */}
      <section className="relative z-10 min-h-[92vh] bg-[#0e0714] py-24 sm:py-28">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: giftOpened
              ? 'radial-gradient(circle at 50% 40%, rgba(232,155,184,0.28), rgba(159,117,216,0.16) 42%, rgba(14,7,20,0.98) 76%)'
              : 'radial-gradient(circle at 50% 45%, rgba(159,117,216,0.16), rgba(14,7,20,0.98) 70%)',
            transition: 'background 1.2s ease',
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-6xl px-6 text-center lg:px-10">
          <div className="flex items-center justify-center gap-2 text-xs text-[#f0d2a8]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>The Grand Finale</span>
          </div>

          <AnimatePresence mode="wait">
            {!giftOpened ? (
              <motion.h2
                key="pre-open-title"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="mt-3 font-display text-[clamp(2.4rem,4.6vw,4.2rem)] font-medium leading-[1.08] text-[#faf4f7]"
              >
                One Last Gift Awaits You
              </motion.h2>
            ) : (
              <motion.div
                key="opened-title"
                initial={{ opacity: 0, scale: 0.9, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              >
                <h2 className="mt-3 font-display text-[clamp(2.7rem,5.6vw,5.2rem)] font-medium leading-[1.04] text-[#faf4f7]">
                  Forever Shining,{' '}
                  <span className="italic text-[#f2a8c6]">Aakansha Yadav</span>
                </h2>
                <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#ecdce6]/82">
                  Happy Birthday to the best sister in the world. May every dream you keep close unfold brighter than you ever imagined, today and always.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Interactive 3D Gift Box Stage */}
          <motion.div
            animate={
              shakeTick > 0 && !giftOpened && giftGate === 'denied'
                ? { x: [0, -10, 10, -7, 7, -3, 3, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.45, ease: 'easeInOut' }}
            className="mx-auto mt-8 h-[380px] w-full max-w-2xl sm:h-[440px]"
          >
            <ThreeGiftScene opened={giftOpened} onClick={handleOpenGift} className="h-full w-full" />
          </motion.div>

          {!giftOpened ? (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 flex flex-col items-center justify-center gap-4"
            >
              <AnimatePresence mode="wait">
                {giftGate === 'denied' && (
                  <motion.div
                    key="gate-denied"
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.28 }}
                    className="flex items-center gap-2 rounded-full border border-[#f29bc0]/45 bg-[#2a122e] px-5 py-2 text-sm font-medium text-[#ffd6e7] shadow-[0_0_24px_rgba(242,155,192,0.25)]"
                  >
                    <Flame className="h-4 w-4 text-[#f0d2a8]" />
                    <span>Blow the candle first</span>
                  </motion.div>
                )}
                {giftGate === 'ready' && (
                  <motion.div
                    key="gate-ready"
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.3 }}
                    className="flex items-center gap-2 rounded-full border border-[#f0d2a8]/55 bg-[#251535] px-5 py-2 text-sm font-medium text-[#f8e4c4] shadow-[0_0_26px_rgba(240,210,168,0.28)]"
                  >
                    <Sparkles className="h-4 w-4 text-[#f29bc0]" />
                    <span>Now click again</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="luxe-gradient-border rounded-full p-[1px] shadow-[0_0_38px_rgba(232,155,184,0.36)]">
                <button
                  type="button"
                  onClick={handleOpenGift}
                  disabled={giftGate === 'denied'}
                  className={`luxe-button-shimmer flex items-center gap-2.5 overflow-hidden rounded-full bg-[#1a0d25] px-8 py-3.5 text-sm font-medium text-[#faf4f7] transition whitespace-nowrap ${
                    giftGate === 'denied'
                      ? 'cursor-not-allowed opacity-70'
                      : 'cursor-pointer hover:-translate-y-0.5 hover:bg-[#271438] active:scale-[0.98]'
                  }`}
                >
                  <Gift className="h-4 w-4 text-[#f0d2a8]" />
                  <span>{giftGate === 'ready' ? 'Now Click Again' : 'Unwrap Your Gift'}</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-4 flex items-center justify-center gap-2 text-sm text-[#f2b3cb]"
            >
              <Heart className="h-4 w-4 fill-[#f29bc0] text-[#f29bc0]" />
              <span>With lots of love, your brother — Abhay Yadav</span>
            </motion.div>
          )}

          {/* Gradually Revealed Photo Collage after opening the gift */}
          <AnimatePresence>
            {giftOpened && (
              <motion.div
                key="finale-collage"
                initial={{ opacity: 0, y: 36 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="mt-20 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-5"
              >
                {collagePhotos.map((photo, idx) => (
                  <motion.div
                    key={`${photo.label}-${idx}`}
                    initial={{ opacity: 0, scale: 0.85, y: 24, rotate: idx % 2 === 0 ? -3 : 3 }}
                    animate={{ opacity: 1, scale: 1, y: 0, rotate: idx % 2 === 0 ? -1.5 : 1.5 }}
                    transition={{
                      duration: 0.8,
                      delay: 0.85 + idx * 0.14,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="overflow-hidden rounded-2xl border border-[#e89bb8]/28 bg-[#180d22] p-2 shadow-[0_18px_46px_rgba(0,0,0,0.52)]"
                  >
                    <div className="aspect-[3/4] overflow-hidden rounded-xl">
                      <img
                        src={photo.src}
                        alt={photo.label}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-105"
                      />
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Final Birthday Party Confirmation (₹500 / ₹1,000 / ₹1,500 / ₹2,000) */}
          <PartyConfirmation />
        </div>
      </section>
    </div>
  );
};
