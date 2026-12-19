/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Music, Pause, Volume2, VolumeX } from 'lucide-react';
import { AmbientLayer } from './components/AmbientLayer';
import { ChapterPrologue } from './components/ChapterPrologue';
import { IntroOverlay } from './components/IntroOverlay';
import { PageTransition, TransitionKind } from './components/PageTransition';
import { ChapterId, DEFAULT_GALLERY, DEFAULT_PORTRAIT_URL, GalleryItem } from './types';
import { birthdaySong } from './utils/birthdaySong';
import { soundEngine } from './utils/soundEngine';

const ChapterCelebration = lazy(() =>
  import('./components/ChapterCelebration').then((m) => ({ default: m.ChapterCelebration })),
);
const ChapterPrescriptionFinale = lazy(() =>
  import('./components/ChapterPrescriptionFinale').then((m) => ({ default: m.ChapterPrescriptionFinale })),
);
const CustomizeDrawer = lazy(() =>
  import('./components/CustomizeDrawer').then((m) => ({ default: m.CustomizeDrawer })),
);

const NAV_ITEMS: { id: ChapterId; label: string }[] = [
  { id: 'prologue', label: 'Prologue' },
  { id: 'celebration', label: 'Celebration' },
  { id: 'prescription', label: 'Prescription' },
];

const ChapterFallback = () => (
  <div className="flex min-h-[60vh] items-center justify-center bg-[#0e0714]">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#e89bb8]/30 border-t-[#e89bb8]" />
  </div>
);

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [chapter, setChapter] = useState<ChapterId>('prologue');
  const [transitionKind, setTransitionKind] = useState<TransitionKind>('none');
  const [soundOn, setSoundOn] = useState(true);
  const [songPlaying, setSongPlaying] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [portraitUrl, setPortraitUrl] = useState<string>(DEFAULT_PORTRAIT_URL);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
  const [voiceName, setVoiceName] = useState<string | null>(null);

  const swapTimerRef = useRef<number | null>(null);
  const endTimerRef = useRef<number | null>(null);

  useEffect(() => {
    soundEngine.enabled = soundOn;
    birthdaySong.setMuted(!soundOn);
  }, [soundOn]);

  useEffect(() => {
    const unsub = birthdaySong.subscribe(() => setSongPlaying(birthdaySong.isPlaying));
    return () => {
      unsub();
      birthdaySong.stop();
    };
  }, []);

  // Pre-warm lazy chapter chunks once browser is idle after initial render
  useEffect(() => {
    const id = window.setTimeout(() => {
      void import('./components/ChapterCelebration');
      void import('./components/ChapterPrescriptionFinale');
    }, 1200);
    return () => {
      clearTimeout(id);
      if (swapTimerRef.current) clearTimeout(swapTimerRef.current);
      if (endTimerRef.current) clearTimeout(endTimerRef.current);
    };
  }, []);

  const navigateTo = (target: ChapterId) => {
    if (target === chapter && !showIntro) return;
    setShowIntro(false);

    if (swapTimerRef.current) clearTimeout(swapTimerRef.current);
    if (endTimerRef.current) clearTimeout(endTimerRef.current);

    const kind: TransitionKind = target === 'prescription' ? 'prescription' : 'curtain';
    setTransitionKind(kind);
    soundEngine.playCurtainSweep();

    swapTimerRef.current = window.setTimeout(() => {
      setChapter(target);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }, 310);

    endTimerRef.current = window.setTimeout(() => {
      setTransitionKind('none');
    }, 800);
  };

  const handleEnterFromIntro = () => {
    soundEngine.playChime(523.25);
    if (soundOn) {
      birthdaySong.play();
    }
    setShowIntro(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleUploadPortrait = (file: File) => {
    const url = URL.createObjectURL(file);
    setPortraitUrl((prev) => {
      if (prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return url;
    });
  };

  const handleUploadGalleryPhoto = (index: number, file: File) => {
    const url = URL.createObjectURL(file);
    setGallery((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        if (item.src.startsWith('blob:')) URL.revokeObjectURL(item.src);
        return { ...item, src: url };
      }),
    );
  };

  const handleUploadVoice = (file: File) => {
    const url = URL.createObjectURL(file);
    setVoiceUrl((prev) => {
      if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return url;
    });
    setVoiceName(file.name);
  };

  const handleResetAll = () => {
    if (portraitUrl.startsWith('blob:')) URL.revokeObjectURL(portraitUrl);
    gallery.forEach((g) => {
      if (g.src.startsWith('blob:')) URL.revokeObjectURL(g.src);
    });
    if (voiceUrl && voiceUrl.startsWith('blob:')) URL.revokeObjectURL(voiceUrl);
    setPortraitUrl(DEFAULT_PORTRAIT_URL);
    setGallery(DEFAULT_GALLERY);
    setVoiceUrl(null);
    setVoiceName(null);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#0e0714] text-[#faf4f7]">
        {/* Persistent delicate ambient layer */}
        <AmbientLayer butterfliesCount={2} particlesCount={12} />

        {/* Cinematic Opening Sequence */}
        <AnimatePresence>
          {showIntro && (
            <IntroOverlay
              portraitUrl={portraitUrl}
              onEnter={handleEnterFromIntro}
            />
          )}
        </AnimatePresence>

        {/* Theatrical Page Transition Overlays */}
        <PageTransition kind={transitionKind} />

        {/* Strict 3-Zone Top Bar Contract */}
        <header className="sticky top-0 z-30 border-b border-white/8 bg-[#0e0714]/94">
          <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-6 px-5 sm:h-[76px] lg:gap-8 lg:px-10">
            {/* Zone 1: Single-element display wordmark */}
            <button
              type="button"
              onClick={() => navigateTo('prologue')}
              className="font-display text-2xl font-medium tracking-tight text-[#faf4f7] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Aakansha Yadav
            </button>

            {/* Zone 2: Clean single-line typography navigation */}
            <nav aria-label="Chapters" className="hidden items-center gap-7 md:flex">
              {NAV_ITEMS.map((item) => {
                const active = chapter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active ? 'text-[#faf4f7]' : 'text-[#e8d5e1]/68 hover:text-[#faf4f7]'
                    }`}
                  >
                    {item.label}
                    {active && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-gradient-to-r from-[#e89bb8] to-[#b284eb]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Single Primary Action */}
            <button
              type="button"
              onClick={() => navigateTo('prescription')}
              className="rounded-full bg-[#e89bb8] px-5 py-2 text-xs font-semibold text-[#140a1d] transition hover:bg-[#f2b5cb] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Finale
            </button>
          </div>
        </header>

        {/* Main Chapter Viewport */}
        <main className="relative z-10">
          <Suspense fallback={<ChapterFallback />}>
            <AnimatePresence mode="wait">
              {chapter === 'prologue' && (
                <motion.div
                  key="chapter-prologue"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <ChapterPrologue
                    portraitUrl={portraitUrl}
                    heroActive={!showIntro}
                    onGoCelebration={() => navigateTo('celebration')}
                  />
                </motion.div>
              )}

              {chapter === 'celebration' && (
                <motion.div
                  key="chapter-celebration"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <ChapterCelebration
                    gallery={gallery}
                    voiceUrl={voiceUrl}
                    voiceName={voiceName}
                    onUploadVoice={handleUploadVoice}
                    onGoPrescription={() => navigateTo('prescription')}
                  />
                </motion.div>
              )}

              {chapter === 'prescription' && (
                <motion.div
                  key="chapter-prescription"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <ChapterPrescriptionFinale
                    portraitUrl={portraitUrl}
                    gallery={gallery}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </Suspense>
        </main>

        {/* Quiet Editorial Footer with Real User Actions */}
        <footer className="relative z-10 border-t border-white/8 bg-[#0b0510] py-8">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 text-xs text-[#e8d5e1]/62 sm:flex-row lg:px-10">
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              <span className="font-display text-base italic text-[#faf4f7]">For My Sister, Aakansha Yadav</span>
              <span aria-hidden="true">·</span>
              <span>With endless love, your brother Abhay Yadav</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4">
              {/* Mobile chapter quick links */}
              <div className="flex items-center gap-3 md:hidden">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`cursor-pointer transition hover:text-[#faf4f7] ${
                      chapter === item.id ? 'text-[#f29bc0]' : ''
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setSoundOn((s) => !s)}
                className="flex items-center gap-1.5 transition hover:text-[#faf4f7] cursor-pointer whitespace-nowrap"
              >
                {soundOn ? <Volume2 className="h-3.5 w-3.5 text-[#f0d2a8]" /> : <VolumeX className="h-3.5 w-3.5" />}
                <span>{soundOn ? 'Sound On' : 'Muted'}</span>
              </button>

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="transition hover:text-[#faf4f7] cursor-pointer whitespace-nowrap"
              >
                Personalize Media
              </button>

              <button
                type="button"
                onClick={() => setShowIntro(true)}
                className="transition hover:text-[#faf4f7] cursor-pointer whitespace-nowrap"
              >
                Replay Intro
              </button>
            </div>
          </div>
        </footer>

        {/* Compact bottom-right Birthday Song toggle (visible after intro) */}
        {!showIntro && (
          <button
            type="button"
            onClick={() => birthdaySong.toggle()}
            aria-label={songPlaying ? 'Pause sister birthday song' : 'Play sister birthday song'}
            className="fixed bottom-4 right-4 z-30 flex h-10 items-center gap-2 rounded-full border border-[#e89bb8]/40 bg-[#170b22]/94 px-4 text-xs font-medium text-[#faf4f7] shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition hover:border-[#f0d2a8]/70 hover:bg-[#231232] active:scale-95 cursor-pointer whitespace-nowrap"
          >
            {songPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5 text-[#f2b3cb]" />
                <span>Pause Song</span>
              </>
            ) : (
              <>
                <Music className="h-3.5 w-3.5 text-[#f0d2a8]" />
                <span>Birthday Song</span>
              </>
            )}
          </button>
        )}

        {/* Personalization Slide-Over Drawer */}
        {drawerOpen && (
          <Suspense fallback={null}>
            <CustomizeDrawer
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              portraitUrl={portraitUrl}
              gallery={gallery}
              voiceName={voiceName}
              onUploadPortrait={handleUploadPortrait}
              onUploadGalleryPhoto={handleUploadGalleryPhoto}
              onUploadVoice={handleUploadVoice}
              onResetAll={handleResetAll}
            />
          </Suspense>
        )}
      </div>
    </MotionConfig>
  );
}
