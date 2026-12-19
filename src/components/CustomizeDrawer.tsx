import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ImagePlus, Mic, RotateCcw, X } from 'lucide-react';
import { GalleryItem } from '../types';

interface CustomizeDrawerProps {
  open: boolean;
  onClose: () => void;
  portraitUrl: string;
  gallery: GalleryItem[];
  voiceName: string | null;
  onUploadPortrait: (file: File) => void;
  onUploadGalleryPhoto: (index: number, file: File) => void;
  onUploadVoice: (file: File) => void;
  onResetAll: () => void;
}

export const CustomizeDrawer: React.FC<CustomizeDrawerProps> = ({
  open,
  onClose,
  portraitUrl,
  gallery,
  voiceName,
  onUploadPortrait,
  onUploadGalleryPhoto,
  onUploadVoice,
  onResetAll,
}) => {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/65"
          />
          <motion.aside
            key="drawer-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-[#e89bb8]/22 bg-[#140a1d] text-[#faf4f7] shadow-[-24px_0_70px_rgba(0,0,0,0.65)]"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <h2 className="font-display text-2xl font-medium">Personalize Media</h2>
                <p className="text-xs text-[#e8d5e1]/65">Swap in real photos and Abhay Yadav&apos;s voice recording.</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close personalization drawer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 transition hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
              {/* Portrait upload */}
              <div>
                <p className="mb-2 font-mono text-xs text-[#f0d2a8]">Hero Portrait</p>
                <div className="flex items-center gap-4">
                  <img
                    src={portraitUrl}
                    alt="Current portrait preview"
                    referrerPolicy="no-referrer"
                    className="h-20 w-16 rounded-lg border border-white/15 object-cover object-top"
                  />
                  <label className="flex cursor-pointer items-center gap-2 rounded-full border border-[#e89bb8]/35 bg-[#231231] px-4 py-2 text-xs font-medium transition hover:bg-[#2f1842]">
                    <ImagePlus className="h-3.5 w-3.5 text-[#f29bc0]" />
                    <span>Upload Portrait</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) onUploadPortrait(f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Voice recording upload */}
              <div className="border-t border-white/10 pt-5">
                <p className="mb-2 font-mono text-xs text-[#f0d2a8]">Abhay Yadav&apos;s Voice Recording</p>
                <div className="flex items-center justify-between gap-3">
                  <p className="truncate text-xs text-[#e8d5e1]/75">
                    {voiceName ?? 'No audio uploaded yet'}
                  </p>
                  <label className="flex shrink-0 cursor-pointer items-center gap-2 rounded-full border border-[#e89bb8]/35 bg-[#231231] px-4 py-2 text-xs font-medium transition hover:bg-[#2f1842]">
                    <Mic className="h-3.5 w-3.5 text-[#f29bc0]" />
                    <span>Choose Audio</span>
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) onUploadVoice(f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Gallery photo slots */}
              <div className="border-t border-white/10 pt-5">
                <p className="mb-3 font-mono text-xs text-[#f0d2a8]">Gallery &amp; Finale Collage</p>
                <div className="space-y-3">
                  {gallery.map((item, idx) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <img
                        src={item.src}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="h-12 w-16 rounded-md border border-white/15 object-cover"
                      />
                      <span className="flex-1 truncate text-xs text-[#e8d5e1]/85">{item.title}</span>
                      <label className="cursor-pointer rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium transition hover:bg-white/10">
                        Replace
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) onUploadGalleryPhoto(idx, f);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 px-6 py-4">
              <button
                type="button"
                onClick={onResetAll}
                className="flex items-center gap-1.5 text-xs text-[#e8d5e1]/70 transition hover:text-[#faf4f7] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restore Defaults</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-[#e89bb8] px-5 py-2 text-xs font-semibold text-[#140a1d] transition hover:bg-[#f2b5cb] cursor-pointer"
              >
                Done
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
