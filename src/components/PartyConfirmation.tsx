import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Check, PartyPopper } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface PartyTier {
  amount: number;
  label: string;
  note: string;
}

const PARTY_TIERS: PartyTier[] = [
  {
    amount: 500,
    label: 'Chai & Cake Treat',
    note: 'Sweet slice of cake and warm evening tea together',
  },
  {
    amount: 1000,
    label: 'Cafe & Dessert',
    note: 'Cozy cafe hangout with coffee and favorite desserts',
  },
  {
    amount: 1500,
    label: 'Dinner Celebration',
    note: 'Proper birthday dinner outing at your favorite place',
  },
  {
    amount: 2000,
    label: 'Grand Party Feast',
    note: 'All-out sister birthday feast with zero compromises',
  },
];

const STORAGE_KEY = 'aakansha_party_confirmation';

export const PartyConfirmation: React.FC = () => {
  const [selected, setSelected] = useState<number>(1000);
  const [confirmed, setConfirmed] = useState<number | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = Number(saved);
        if (PARTY_TIERS.some((t) => t.amount === parsed)) {
          setSelected(parsed);
          setConfirmed(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleConfirm = () => {
    setConfirmed(selected);
    try {
      window.localStorage.setItem(STORAGE_KEY, String(selected));
    } catch {
      // ignore storage errors
    }
    soundEngine.playCelebrationChord();
    confetti({
      particleCount: 85,
      spread: 85,
      origin: { y: 0.72 },
      colors: ['#f0d2a8', '#e89bb8', '#b789eb', '#fff2f7'],
    });
  };

  const activeTier = PARTY_TIERS.find((t) => t.amount === (confirmed ?? selected)) ?? PARTY_TIERS[1];

  return (
    <motion.section
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto mt-20 max-w-4xl rounded-3xl border border-[#f0d2a8]/25 bg-gradient-to-b from-[#1a0e28] to-[#13091c] p-7 text-center shadow-[0_28px_80px_rgba(0,0,0,0.52)] sm:p-11"
    >
      <p className="font-mono text-xs text-[#f0d2a8]">One Final Step · 20 Dec 2026</p>
      <h3 className="mt-2 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-medium leading-[1.1] text-[#faf4f7]">
        Birthday Party Confirmation
      </h3>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#e8d5e1]/75">
        Pick your birthday party budget below and lock it in with your brother Abhay Yadav.
      </p>

      <AnimatePresence mode="wait">
        {confirmed === null ? (
          <motion.div
            key="party-select-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28 }}
            className="mt-8"
          >
            <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
              {PARTY_TIERS.map((tier) => {
                const isActive = selected === tier.amount;
                return (
                  <button
                    key={tier.amount}
                    type="button"
                    onClick={() => {
                      setSelected(tier.amount);
                      soundEngine.playChime(tier.amount >= 1500 ? 659.25 : 523.25);
                    }}
                    className={`flex flex-col items-start rounded-2xl border p-5 text-left transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'border-[#f0d2a8] bg-[#2a163d] shadow-[0_0_28px_rgba(240,210,168,0.22)] -translate-y-0.5'
                        : 'border-white/12 bg-[#160b21] hover:border-[#e89bb8]/45 hover:bg-[#1f102e]'
                    }`}
                  >
                    <span className="font-mono text-2xl font-medium tabular-nums text-[#faf4f7] sm:text-3xl">
                      ₹{tier.amount.toLocaleString('en-IN')}
                    </span>
                    <span className="mt-2 font-display text-lg font-medium text-[#f2b3cb]">
                      {tier.label}
                    </span>
                    <span className="mt-1 text-xs leading-relaxed text-[#e8d5e1]/68">
                      {tier.note}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex justify-center">
              <div className="luxe-gradient-border rounded-full p-[1px] shadow-[0_0_32px_rgba(240,210,168,0.28)]">
                <button
                  type="button"
                  onClick={handleConfirm}
                  className="luxe-button-shimmer flex items-center gap-2.5 overflow-hidden rounded-full bg-[#1a0d25] px-8 py-3.5 text-sm font-medium text-[#faf4f7] transition hover:-translate-y-0.5 hover:bg-[#271438] active:scale-[0.98] whitespace-nowrap cursor-pointer"
                >
                  <PartyPopper className="h-4 w-4 text-[#f0d2a8]" />
                  <span>Confirm ₹{selected.toLocaleString('en-IN')} Party</span>
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="party-confirmed-view"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-8 max-w-lg rounded-2xl border border-[#f0d2a8]/45 bg-[#231233] p-7 shadow-[0_18px_48px_rgba(0,0,0,0.45)]"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#f0d2a8] to-[#e89bb8] text-[#140a1d]">
              <Check className="h-6 w-6 stroke-[2.5]" />
            </div>

            <p className="mt-4 font-mono text-xs text-[#f0d2a8]">Party Confirmed</p>
            <h4 className="mt-1 font-display text-4xl font-medium tabular-nums text-[#faf4f7]">
              ₹{confirmed.toLocaleString('en-IN')}
            </h4>
            <p className="mt-1 font-display text-xl italic text-[#f2b3cb]">
              {activeTier.label}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#e8d5e1]/80">
              Screenshot saved in spirit! Abhay Yadav &amp; Aakansha Yadav&apos;s birthday party is locked in for <span className="text-[#faf4f7]">20 Dec 2026</span>.
            </p>

            <button
              type="button"
              onClick={() => setConfirmed(null)}
              className="mt-6 rounded-full border border-white/18 bg-white/5 px-5 py-2 text-xs font-medium text-[#e8d5e1] transition hover:border-[#f0d2a8]/55 hover:text-[#faf4f7] cursor-pointer"
            >
              Change Amount
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};
