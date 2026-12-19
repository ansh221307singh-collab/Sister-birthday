import React, { useEffect, useRef, useState } from 'react';
import { Heart, Pause, Play, Upload, Volume2 } from 'lucide-react';
import { birthdaySong } from '../utils/birthdaySong';
import { EcgHeartbeat } from './EcgHeartbeat';

interface VoicePlayerProps {
  voiceUrl: string | null;
  voiceName: string | null;
  coverUrl: string;
  onUploadVoice: (file: File) => void;
}

const BAR_COUNT = 28;

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const VoicePlayer: React.FC<VoicePlayerProps> = ({
  voiceUrl,
  voiceName,
  coverUrl,
  onUploadVoice,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const boundElRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number>(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bars, setBars] = useState<number[]>(() => Array(BAR_COUNT).fill(0.14));
  const [heartPulse, setHeartPulse] = useState(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setBars(Array(BAR_COUNT).fill(0.14));
    setHeartPulse(1);
    setErrorMsg(null);
  }, [voiceUrl]);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const setupAnalyser = () => {
    const audioEl = audioRef.current;
    if (!audioEl) return;
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      audioCtxRef.current = new AudioCtx();
      sourceNodeRef.current = null;
      boundElRef.current = null;
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }
    if (!sourceNodeRef.current || boundElRef.current !== audioEl) {
      try {
        sourceNodeRef.current?.disconnect();
        sourceNodeRef.current = audioCtxRef.current.createMediaElementSource(audioEl);
        const analyser = audioCtxRef.current.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.82;
        sourceNodeRef.current.connect(analyser);
        analyser.connect(audioCtxRef.current.destination);
        analyserRef.current = analyser;
        boundElRef.current = audioEl;
      } catch {
        analyserRef.current = null;
      }
    }
  };

  useEffect(() => {
    if (!isPlaying) {
      cancelAnimationFrame(rafRef.current);
      setBars((prev) => prev.map((v) => Math.max(0.12, v * 0.65)));
      setHeartPulse(1);
      return;
    }

    const analyser = analyserRef.current;
    if (!analyser) return;
    const data = new Uint8Array(analyser.frequencyBinCount);

    const loop = () => {
      analyser.getByteFrequencyData(data);
      const step = Math.max(1, Math.floor(data.length / BAR_COUNT));
      const nextBars: number[] = [];
      let energy = 0;
      for (let i = 0; i < BAR_COUNT; i++) {
        const val = (data[Math.min(data.length - 1, i * step)] || 0) / 255;
        energy += val;
        nextBars.push(0.12 + val * 0.88);
      }
      const avg = energy / BAR_COUNT;
      setBars(nextBars);
      setHeartPulse(1 + avg * 0.42);
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isPlaying]);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el || !voiceUrl) return;
    setErrorMsg(null);
    setupAnalyser();
    try {
      if (el.paused) {
        birthdaySong.stop();
        await el.play();
        setIsPlaying(true);
      } else {
        el.pause();
        setIsPlaying(false);
      }
    } catch {
      setErrorMsg('Unable to play this audio file. Please try an MP3, WAV, or M4A recording.');
      setIsPlaying(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = audioRef.current;
    const next = Number(e.target.value);
    if (!el || !Number.isFinite(next)) return;
    el.currentTime = next;
    setCurrentTime(next);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onUploadVoice(file);
    e.target.value = '';
  };

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#e89bb8]/22 bg-[#170c21] p-6 sm:p-8 shadow-[0_24px_64px_rgba(0,0,0,0.45)]">
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Upload Abhay Yadav's voice recording"
      />

      {voiceUrl && (
        <audio
          ref={audioRef}
          src={voiceUrl}
          preload="metadata"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
          onEnded={() => {
            setIsPlaying(false);
            setCurrentTime(0);
          }}
        />
      )}

      <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-8">
        {/* Cover & real-time pulsing heart */}
        <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-[#f0d2a8]/25 bg-[#231231] sm:h-32 sm:w-32">
          <img
            src={coverUrl}
            alt="Voice note cover"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0e0714]/45 flex items-center justify-center">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#f29bc0]/60 bg-[#1a0d25]/85 shadow-[0_0_24px_rgba(242,155,192,0.5)]"
              style={{
                transform: `scale(${heartPulse.toFixed(3)})`,
                transition: 'transform 90ms ease-out',
              }}
            >
              <Heart className="h-5 w-5 fill-[#f29bc0] text-[#f29bc0]" />
            </div>
          </div>
        </div>

        {/* Audio details & live Web Audio waveform */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs text-[#e89bb8]">A Message from Your Brother, Abhay Yadav</p>
              <h3 className="mt-1 font-display text-2xl sm:text-3xl text-[#faf4f7]">
                {voiceName ? voiceName.replace(/\.[^.]+$/, '') : 'Voice Note Ready for Your Recording'}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 rounded-full border border-[#e89bb8]/35 bg-[#241333] px-4 py-2 text-xs font-medium text-[#faf4f7] transition-colors hover:border-[#e89bb8]/70 hover:bg-[#2f1842] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-[#f0d2a8]" />
              <span>{voiceUrl ? 'Replace Audio' : 'Upload Voice Note'}</span>
            </button>
          </div>

          {!voiceUrl ? (
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#e8d5e1]/72">
              Attach Abhay Yadav&apos;s real birthday voice recording (MP3, M4A, or WAV). Once loaded, the waveform bars, glowing heartbeat line, and playback progress synchronize directly with the real audio frequencies.
            </p>
          ) : (
            <div className="mt-5">
              {/* Real FFT frequency waveform bars */}
              <div className="flex h-12 items-end gap-[3px] sm:gap-1" aria-hidden="true">
                {bars.map((val, idx) => {
                  const barPct = (idx / BAR_COUNT) * 100;
                  const active = barPct <= progress;
                  return (
                    <div
                      key={idx}
                      className="flex-1 rounded-full transition-[height,background-color] duration-75"
                      style={{
                        height: `${Math.round(val * 100)}%`,
                        background: active
                          ? 'linear-gradient(180deg, #f5bfd6 0%, #c9628b 100%)'
                          : 'rgba(159, 117, 216, 0.32)',
                        boxShadow: active && isPlaying ? '0 0 10px rgba(242,155,192,0.55)' : 'none',
                      }}
                    />
                  );
                })}
              </div>

              {/* Controls & Scrub Bar */}
              <div className="mt-4 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => void togglePlay()}
                  aria-label={isPlaying ? 'Pause voice message' : 'Play voice message'}
                  className="luxe-button-shimmer relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#e89bb8] to-[#9f75d8] text-[#140a1d] shadow-[0_0_24px_rgba(232,155,184,0.38)] transition hover:scale-105 active:scale-95 cursor-pointer"
                >
                  {isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="ml-0.5 h-4 w-4 fill-current" />}
                </button>

                <div className="flex-1">
                  <input
                    type="range"
                    min={0}
                    max={duration || 1}
                    step={0.05}
                    value={currentTime}
                    onChange={handleSeek}
                    aria-label="Seek voice message"
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#361d4a] accent-[#e89bb8]"
                  />
                  <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] tabular-nums text-[#e8d5e1]/65">
                    <span>{formatTime(currentTime)}</span>
                    <span className="flex items-center gap-1">
                      <Volume2 className="h-3 w-3 text-[#f0d2a8]" />
                      {formatTime(duration)}
                    </span>
                  </div>
                </div>
              </div>

              {errorMsg && <p className="mt-3 text-xs text-[#f8b4c8]">{errorMsg}</p>}
            </div>
          )}
        </div>
      </div>

      {/* Synced bottom ECG strip */}
      <div className="mt-6 border-t border-[#e89bb8]/12 pt-4">
        <EcgHeartbeat height={34} loop={isPlaying} pulseScale={isPlaying ? heartPulse : 1} />
      </div>
    </div>
  );
};
