import React, { useEffect, useState } from 'react';
import { Music, Pause, Play, Repeat, Volume2 } from 'lucide-react';
import { birthdaySong } from '../utils/birthdaySong';

const BAR_COUNT = 24;

function formatSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
}

export const BirthdaySongCard: React.FC = () => {
  const [, forceUpdate] = useState(0);
  const [bars, setBars] = useState<number[]>(() => Array(BAR_COUNT).fill(0.14));

  useEffect(() => {
    return birthdaySong.subscribe(() => forceUpdate((n) => n + 1));
  }, []);

  useEffect(() => {
    if (!birthdaySong.isPlaying) {
      setBars(Array(BAR_COUNT).fill(0.14));
      return;
    }
    let raf = 0;
    const tick = () => {
      setBars(birthdaySong.getLevels(BAR_COUNT));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [birthdaySong.isPlaying]);

  const playing = birthdaySong.isPlaying;
  const pct = Math.round(birthdaySong.progress * 100);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#f0d2a8]/28 bg-gradient-to-br from-[#1f102e] via-[#180c24] to-[#140a1d] p-6 sm:p-7 shadow-[0_20px_54px_rgba(0,0,0,0.45)]">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={() => birthdaySong.toggle()}
            aria-label={playing ? 'Pause birthday song' : 'Play sister birthday song'}
            className="luxe-button-shimmer relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#f0d2a8] via-[#e89bb8] to-[#9f75d8] text-[#140a1d] shadow-[0_0_28px_rgba(232,155,184,0.45)] transition hover:scale-105 active:scale-95 cursor-pointer"
          >
            {playing ? <Pause className="h-5 w-5 fill-current" /> : <Play className="ml-0.5 h-5 w-5 fill-current" />}
          </button>

          <div className="min-w-0">
            <p className="flex items-center gap-1.5 font-mono text-[11px] text-[#f0d2a8]">
              <Music className="h-3.5 w-3.5" />
              <span>Sister Birthday Song</span>
            </p>
            <h3 className="mt-0.5 truncate font-display text-2xl font-medium text-[#faf4f7] sm:text-3xl">
              Happy Birthday, Aakansha Yadav
            </h3>
            <p className="text-xs text-[#e8d5e1]/68">
              Music-box &amp; warm piano melody from your brother Abhay Yadav
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-center">
          <button
            type="button"
            onClick={() => birthdaySong.toggleLoop()}
            aria-label="Toggle loop"
            title={birthdaySong.loop ? 'Loop on' : 'Loop off'}
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition cursor-pointer ${
              birthdaySong.loop
                ? 'border-[#e89bb8]/55 bg-[#e89bb8]/16 text-[#f2b3cb]'
                : 'border-white/15 bg-white/5 text-[#e8d5e1]/55 hover:text-[#faf4f7]'
            }`}
          >
            <Repeat className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-3 py-1.5">
            <Volume2 className="h-3.5 w-3.5 text-[#f0d2a8]" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={birthdaySong.volume}
              onChange={(e) => birthdaySong.setVolume(Number(e.target.value))}
              aria-label="Birthday song volume"
              className="h-1 w-16 cursor-pointer appearance-none rounded-full bg-[#361d4a] accent-[#e89bb8]"
            />
          </div>
        </div>
      </div>

      {/* Live audio spectrum bars */}
      <div className="mt-5 flex h-10 items-end gap-[3px] sm:gap-1" aria-hidden="true">
        {bars.map((val, idx) => {
          const active = (idx / BAR_COUNT) * 100 <= pct;
          return (
            <div
              key={idx}
              className="flex-1 rounded-full transition-[height] duration-75"
              style={{
                height: `${Math.round(val * 100)}%`,
                background: active || playing
                  ? 'linear-gradient(180deg, #f0d2a8 0%, #e89bb8 60%, #9f75d8 100%)'
                  : 'rgba(232,155,184,0.22)',
              }}
            />
          );
        })}
      </div>

      {/* Thin progress line + timestamps */}
      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#f0d2a8] via-[#e89bb8] to-[#9f75d8] transition-[width] duration-150"
          style={{ width: `${playing ? pct : 0}%` }}
        />
      </div>
      <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] tabular-nums text-[#e8d5e1]/60">
        <span>{playing ? formatSec(birthdaySong.currentTime) : '0:00'}</span>
        <span>{formatSec(birthdaySong.duration)}</span>
      </div>
    </div>
  );
};
