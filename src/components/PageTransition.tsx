import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';

export type TransitionKind = 'none' | 'curtain' | 'prescription';

interface PageTransitionProps {
  kind: TransitionKind;
}

export const PageTransition: React.FC<PageTransitionProps> = ({ kind }) => {
  return (
    <AnimatePresence>
      {kind === 'curtain' && (
        <motion.div
          key="curtain-transition"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="pointer-events-none fixed inset-0 z-50 flex overflow-hidden"
          aria-hidden="true"
        >
          {/* Left glowing velvet curtain panel */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: ['-100%', '0%', '0%', '-100%'] }}
            transition={{ duration: 0.78, times: [0, 0.36, 0.56, 1], ease: [0.76, 0, 0.24, 1] }}
            className="relative h-full w-1/2 border-r border-[#f0d2a8]/35"
            style={{
              background:
                'linear-gradient(125deg, #2d0f36 0%, #5e1f52 55%, #8f3a6d 100%)',
              boxShadow: '24px 0 70px rgba(232,155,184,0.35)',
            }}
          />
          {/* Right glowing velvet curtain panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: ['100%', '0%', '0%', '100%'] }}
            transition={{ duration: 0.78, times: [0, 0.36, 0.56, 1], ease: [0.76, 0, 0.24, 1] }}
            className="relative h-full w-1/2 border-l border-[#f0d2a8]/35"
            style={{
              background:
                'linear-gradient(235deg, #240f3b 0%, #532675 55%, #8c3d72 100%)',
              boxShadow: '-24px 0 70px rgba(159,117,216,0.35)',
            }}
          />

          {/* Center floating hearts & sparkles burst */}
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [0.7, 1.05, 1.1, 1.35] }}
            transition={{ duration: 0.74, times: [0, 0.35, 0.6, 1] }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center"
          >
            <div className="flex items-center gap-3 text-[#f8d7e6]">
              <Sparkles className="h-5 w-5 text-[#f0d2a8]" />
              <Heart className="h-9 w-9 fill-[#f29bc0] text-[#f29bc0] drop-shadow-[0_0_20px_rgba(242,155,192,0.85)]" />
              <Sparkles className="h-5 w-5 text-[#f0d2a8]" />
            </div>
            <p className="font-display text-3xl italic tracking-wide text-[#faf4f7]">
              Chapter Two · The Celebration
            </p>
          </motion.div>
        </motion.div>
      )}

      {kind === 'prescription' && (
        <motion.div
          key="prescription-transition"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[#0e0714]/70"
          aria-hidden="true"
        >
          <motion.div
            initial={{ y: '105%', rotate: -4, scale: 0.92 }}
            animate={{
              y: ['105%', '0%', '0%', '-115%'],
              rotate: [-4, 0, 0, 3],
              scale: [0.92, 1, 1, 0.96],
            }}
            transition={{ duration: 0.78, times: [0, 0.38, 0.62, 1], ease: [0.22, 1, 0.36, 1] }}
            className="w-[min(90vw,540px)] rounded-xl border border-[#c8a98e]/45 bg-[#f9f3ed] p-10 text-[#24122d] shadow-[0_32px_90px_rgba(0,0,0,0.6)]"
          >
            <div className="flex items-start justify-between border-b border-[#24122d]/15 pb-4">
              <div>
                <p className="font-display text-4xl font-semibold italic leading-none text-[#8d335c]">Rx</p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.2em] text-[#24122d]/60">
                  Official Birthday Prescription
                </p>
              </div>
              <span className="font-mono text-xs text-[#24122d]/55">Ref. 2026</span>
            </div>
            <div className="mt-6 space-y-2">
              <p className="font-display text-3xl text-[#24122d]">For Aakansha Yadav</p>
              <p className="text-sm leading-relaxed text-[#24122d]/72">
                A special birthday wish from your brother Abhay Yadav and your final surprise...
              </p>
            </div>
            <div className="mt-8 h-px w-full bg-gradient-to-r from-transparent via-[#b33c6f]/50 to-transparent" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
