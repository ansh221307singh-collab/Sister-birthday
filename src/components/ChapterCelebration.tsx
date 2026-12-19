import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowRight, Flame, RotateCcw, Sparkles, Wind } from 'lucide-react';
import { GalleryItem } from '../types';
import { soundEngine } from '../utils/soundEngine';
import { BirthdaySongCard } from './BirthdaySongCard';
import { EcgHeartbeat } from './EcgHeartbeat';
import { FireworksCanvas } from './FireworksCanvas';
import { GallerySection } from './GallerySection';
import { ThreeCakeScene } from './ThreeCakeScene';
import { VoicePlayer } from './VoicePlayer';

interface ChapterCelebrationProps {
  gallery: GalleryItem[];
  voiceUrl: string | null;
  voiceName: string | null;
  onUploadVoice: (file: File) => void;
  onGoPrescription: () => void;
}

export const ChapterCelebration: React.FC<ChapterCelebrationProps> = ({
  gallery,
  voiceUrl,
  voiceName,
  onUploadVoice,
  onGoPrescription,
}) => {
  const [candlesLit, setCandlesLit] = useState(true);
  const [celebrated, setCelebrated] = useState(false);

  const fireGoldenConfetti = () => {
    const colors = ['#f29bc0', '#b789eb', '#f0d2a8', '#fff1f6'];
    confetti({
      particleCount: 90,
      spread: 80,
      origin: { y: 0.58 },
      colors,
      ticks: 220,
      gravity: 0.85,
    });
    window.setTimeout(() => {
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 60,
        origin: { x: 0.08, y: 0.65 },
        colors,
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 60,
        origin: { x: 0.92, y: 0.65 },
        colors,
      });
    }, 340);
  };

  const handleBlowCandles = () => {
    if (!candlesLit) return;
    setCandlesLit(false);
    setCelebrated(true);
    soundEngine.playCandleBlow();
    window.setTimeout(() => {
      fireGoldenConfetti();
      soundEngine.playFireworkBurst();
    }, 450);
  };

  const handleRelight = () => {
    setCandlesLit(true);
    setCelebrated(false);
    soundEngine.playChime(587.33);
  };

  return (
    <div className="relative overflow-hidden">
      <FireworksCanvas active={celebrated} intensity="celebration" />

      {/* Section 1: Interactive 3D Birthday Cake Stage */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-20 pt-12 lg:px-10 lg:pt-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-sans text-xs tracking-wide text-[#f0d2a8]">
            <span>Chapter Two</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>The Celebration</span>
          </p>

          <AnimatePresence mode="wait">
            {celebrated ? (
              <motion.h1
                key="birthday-banner"
                initial={{ opacity: 0, scale: 0.88, y: 18, filter: 'blur(6px)' }}
                animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className="mt-3 font-display text-[clamp(2.8rem,5.4vw,4.9rem)] font-medium leading-[1.04] text-[#faf4f7]"
              >
                Happy Birthday,{' '}
                <span className="italic text-[#f2a8c6]">Aakansha Yadav</span>
              </motion.h1>
            ) : (
              <motion.h1
                key="wish-banner"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.65 }}
                className="mt-3 font-display text-[clamp(2.6rem,5vw,4.4rem)] font-medium leading-[1.06] text-[#faf4f7]"
              >
                Close Your Eyes and{' '}
                <span className="italic text-[#f0d2a8]">Make a Wish</span>
              </motion.h1>
            )}
          </AnimatePresence>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#e8d5e1]/78 sm:text-base">
            {candlesLit
              ? 'Drag gently to turn the three-tier birthday cake in 3D, then blow out the candles to start the fireworks.'
              : 'Your wish is carried upward with the balloons, golden confetti, and soft candle smoke.'}
          </p>
        </div>

        {/* 3D Cake Viewport */}
        <motion.div
          initial={{ opacity: 0, scale: 0.93 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto mt-8 h-[400px] w-full max-w-4xl overflow-hidden rounded-3xl border border-[#e89bb8]/20 bg-[radial-gradient(circle_at_50%_45%,rgba(159,117,216,0.2),rgba(14,7,20,0.85)_72%)] sm:h-[470px]"
        >
          <ThreeCakeScene candlesLit={candlesLit} className="h-full w-full" />

          {/* Unified compact bottom control dock inside cake frame */}
          <div className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-center px-4">
            <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/15 bg-[#160b20]/90 px-4 py-2 shadow-[0_12px_36px_rgba(0,0,0,0.55)]">
              {candlesLit ? (
                <button
                  type="button"
                  onClick={handleBlowCandles}
                  className="luxe-button-shimmer relative flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#e89bb8] to-[#b284eb] px-6 py-2.5 text-sm font-semibold text-[#140a1d] transition hover:brightness-105 active:scale-[0.97] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Wind className="h-4 w-4" />
                  <span>Blow Out Candles</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRelight}
                  className="flex items-center gap-2 rounded-full border border-[#f0d2a8]/40 bg-[#251335] px-5 py-2 text-xs font-medium text-[#faf4f7] transition hover:bg-[#311946] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Flame className="h-3.5 w-3.5 text-[#f0d2a8]" />
                  <span>Relight Candles</span>
                  <RotateCcw className="ml-0.5 h-3 w-3 opacity-70" />
                </button>
              )}
              <span className="hidden text-xs text-[#e8d5e1]/65 sm:inline whitespace-nowrap">
                Drag to rotate cake
              </span>
            </div>
          </div>
        </motion.div>

        <div className="mx-auto mt-14 max-w-2xl">
          <EcgHeartbeat height={42} loop={false} />
        </div>
      </section>

      {/* Section 2: Sister Birthday Song + Abhay Yadav's Real Voice Message Studio */}
      <section id="voice-message" className="relative z-10 border-t border-[#e89bb8]/12 bg-[#12081b] py-20 sm:py-24">
        <div className="mx-auto max-w-4xl space-y-8 px-6 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7 }}
            className="text-center"
          >
            <p className="font-mono text-xs text-[#f0d2a8]">Birthday Soundtrack &amp; Voice Studio</p>
            <h2 className="mt-2 font-display text-[clamp(2rem,3.4vw,3.1rem)] font-medium text-[#faf4f7]">
              A Song &amp; Words Just for You
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <BirthdaySongCard />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <VoicePlayer
              voiceUrl={voiceUrl}
              voiceName={voiceName}
              coverUrl={gallery[0]?.src ?? '/src/assets/images/akanksha_stethoscope_art_1797700900393.jpg'}
              onUploadVoice={onUploadVoice}
            />
          </motion.div>
        </div>
      </section>

      {/* Section 3: Curated Photo Gallery & Lightbox */}
      <section id="gallery" className="relative z-10 border-t border-[#e89bb8]/12 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-6 lg:px-10">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs text-[#f0d2a8]">Curated Moments</p>
              <h2 className="mt-2 font-display text-[clamp(2rem,3.5vw,3.2rem)] font-medium text-[#faf4f7]">
                Frames of Light &amp; Grace
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[#e8d5e1]/72">
              Tap any photograph to open the full-screen lightbox and swipe through the collection.
            </p>
          </div>

          <GallerySection items={gallery} />

          {/* Transition CTA into Chapter 3 (Prescription Paper Reveal) */}
          <div className="mt-20 flex flex-col items-center text-center">
            <div className="flex items-center gap-2 text-xs text-[#f0d2a8]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>One final chapter awaits</span>
            </div>
            <div className="luxe-gradient-border mt-5 rounded-full p-[1px] shadow-[0_0_34px_rgba(159,117,216,0.3)]">
              <button
                type="button"
                onClick={onGoPrescription}
                className="luxe-button-shimmer group relative flex items-center gap-2.5 overflow-hidden rounded-full bg-[#1a0d25] px-8 py-4 text-sm font-medium text-[#faf4f7] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#28143a] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open Chapter Three: The Prescription &amp; Finale</span>
                <ArrowRight className="h-4 w-4 text-[#f29bc0] transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
