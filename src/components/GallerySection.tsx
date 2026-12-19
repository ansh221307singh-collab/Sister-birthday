import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { GalleryItem } from '../types';
import { TiltCard } from './TiltCard';

interface GallerySectionProps {
  items: GalleryItem[];
}

export const GallerySection: React.FC<GallerySectionProps> = ({ items }) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const goNext = () => {
    setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % items.length));
  };

  const goPrev = () => {
    setSelectedIndex((prev) => (prev === null ? null : (prev - 1 + items.length) % items.length));
  };

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedIndex, items.length]);

  const activeItem = selectedIndex !== null ? items[selectedIndex] : null;

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        {items.map((item, idx) => {
          const spanClass =
            idx === 0
              ? 'md:col-span-5'
              : idx === 1
                ? 'md:col-span-7'
                : idx === 2
                  ? 'md:col-span-6'
                  : 'md:col-span-6';
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.72, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className={spanClass}
            >
              <TiltCard
                onClick={() => setSelectedIndex(idx)}
                className="group h-full cursor-pointer rounded-2xl border border-[#e89bb8]/18 bg-[#180d22] shadow-[0_16px_44px_rgba(0,0,0,0.38)]"
              >
                <div className="relative h-72 w-full overflow-hidden sm:h-80">
                  <img
                    src={item.src}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0e0714]/90 via-[#0e0714]/25 to-transparent" />
                  <div className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#0e0714]/55 text-[#faf4f7] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <Expand className="h-4 w-4" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <p className="font-sans text-xs text-[#f0d2a8]/90">
                      <span>{item.date}</span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span>{item.location}</span>
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-medium text-[#faf4f7] sm:text-3xl">
                      {item.title}
                    </h3>
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          );
        })}
      </div>

      {/* Fullscreen Swipeable Lightbox */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            key="lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSelectedIndex(null)}
            onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchStartX === null) return;
              const dx = e.changedTouches[0].clientX - touchStartX;
              if (dx > 50) goPrev();
              else if (dx < -50) goNext();
              setTouchStartX(null);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#09040e]/92 p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close lightbox"
              className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#1a0d25] text-[#faf4f7] transition hover:bg-[#2a153a] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Previous photo"
              className="absolute left-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#1a0d25]/90 text-[#faf4f7] transition hover:bg-[#2a153a] sm:flex cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Next photo"
              className="absolute right-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#1a0d25]/90 text-[#faf4f7] transition hover:bg-[#2a153a] sm:flex cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl overflow-hidden rounded-2xl border border-[#e89bb8]/28 bg-[#150b1e] shadow-[0_36px_90px_rgba(0,0,0,0.7)]"
            >
              <div className="relative max-h-[66vh] overflow-hidden bg-[#0e0714]">
                <img
                  src={activeItem.src}
                  alt={activeItem.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[66vh] w-full object-contain"
                />
              </div>
              <div className="p-6 sm:p-7">
                <p className="font-mono text-xs text-[#f0d2a8]">
                  {activeItem.date} · {activeItem.location}
                </p>
                <h3 className="mt-1 font-display text-3xl text-[#faf4f7]">{activeItem.title}</h3>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#e8d5e1]/80">{activeItem.caption}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
