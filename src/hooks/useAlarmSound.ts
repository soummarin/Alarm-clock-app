'use client';
import { useEffect, useRef, useState, useCallback } from 'react';

/* ============================================================
   SOUND ENGINE — Rise Premium Audio
   Each sound has a unique, recognizable synthesized pattern
   ============================================================ */

type SoundId = string;

function createAudioContext(): AudioContext | null {
  try {
    return new (window.AudioContext || (window as any).webkitAudioContext)();
  } catch { return null; }
}

function resumeCtx(ctx: AudioContext) {
  if (ctx.state === 'suspended') ctx.resume();
}

// --- Individual sound synthesizers ---

function playMorningEnergy(ctx: AudioContext, t: number) {
  // Uplifting, energetic rising arpeggio
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, t + i * 0.12);
    gain.gain.setValueAtTime(0, t + i * 0.12);
    gain.gain.linearRampToValueAtTime(0.35, t + i * 0.12 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.12 + 0.25);
    osc.start(t + i * 0.12);
    osc.stop(t + i * 0.12 + 0.3);
  });
}

function playDigitalRetro(ctx: AudioContext, t: number) {
  // 8-bit style two-tone beep
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();
  osc1.connect(gain); osc2.connect(gain);
  gain.connect(ctx.destination);
  osc1.type = 'square'; osc1.frequency.value = 880;
  osc2.type = 'square'; osc2.frequency.value = 0;
  // Two beeps
  gain.gain.setValueAtTime(0.4, t);
  gain.gain.setValueAtTime(0.4, t + 0.1);
  gain.gain.setValueAtTime(0, t + 0.15);
  gain.gain.setValueAtTime(0.4, t + 0.2);
  gain.gain.setValueAtTime(0, t + 0.32);
  osc1.start(t); osc1.stop(t + 0.35);
  
  // Pitch sweep
  const osc3 = ctx.createOscillator();
  const g2 = ctx.createGain();
  osc3.connect(g2); g2.connect(ctx.destination);
  osc3.type = 'sawtooth';
  osc3.frequency.setValueAtTime(440, t);
  osc3.frequency.linearRampToValueAtTime(880, t + 0.15);
  g2.gain.setValueAtTime(0.2, t);
  g2.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
  osc3.start(t); osc3.stop(t + 0.2);
}

function playSoftPiano(ctx: AudioContext, t: number) {
  // Soft, warm sine melody (C major chord arpeggio)
  const notes = [261.63, 329.63, 392.0]; // C4 E4 G4
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, t + i * 0.18);
    gain.gain.linearRampToValueAtTime(0.3, t + i * 0.18 + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.18 + 0.7);
    osc.start(t + i * 0.18);
    osc.stop(t + i * 0.18 + 0.8);
  });
}

function playBirdsSinging(ctx: AudioContext, t: number) {
  // Chirping bird-like high frequency sweeps
  for (let i = 0; i < 3; i++) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = 'sine';
    const startFreq = 1800 + Math.random() * 600;
    osc.frequency.setValueAtTime(startFreq, t + i * 0.15);
    osc.frequency.linearRampToValueAtTime(startFreq * 1.5, t + i * 0.15 + 0.08);
    osc.frequency.linearRampToValueAtTime(startFreq, t + i * 0.15 + 0.16);
    gain.gain.setValueAtTime(0, t + i * 0.15);
    gain.gain.linearRampToValueAtTime(0.25, t + i * 0.15 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.15 + 0.18);
    osc.start(t + i * 0.15);
    osc.stop(t + i * 0.15 + 0.2);
  }
}

function playOceanWaves(ctx: AudioContext, t: number) {
  // White noise + low-frequency LFO for ocean wave effect
  const bufferSize = ctx.sampleRate * 0.6;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 500;
  
  const gain = ctx.createGain();
  source.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
  
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.3, t + 0.2);
  gain.gain.linearRampToValueAtTime(0.05, t + 0.55);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.62);
  
  source.start(t);
  source.stop(t + 0.65);
}

function playEnergyBurst(ctx: AudioContext, t: number) {
  // Aggressive, sharp alarm burst
  [0, 0.13, 0.26].forEach((offset) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = 'square';
    osc.frequency.setValueAtTime(1200, t + offset);
    osc.frequency.exponentialRampToValueAtTime(600, t + offset + 0.1);
    gain.gain.setValueAtTime(0.5, t + offset);
    gain.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.12);
    osc.start(t + offset);
    osc.stop(t + offset + 0.14);
  });
}

// Map sound ID to synthesizer function
type SoundSynth = (ctx: AudioContext, t: number) => void;

const SOUND_SYNTHMAP: Record<string, SoundSynth> = {
  'morning-energy': playMorningEnergy,
  'digital-retro':  playDigitalRetro,
  'soft-piano':     playSoftPiano,
  'birds-singing':  playBirdsSinging,
  'ocean-waves':    playOceanWaves,
  'energy-burst':   playEnergyBurst,
};

const getSynth = (id: string): SoundSynth =>
  SOUND_SYNTHMAP[id] ?? playMorningEnergy;

/* ============================================================
   useAlarmSound — Loops sound during alarm ring
   ============================================================ */
export function useAlarmSound(isActive: boolean, soundType: string) {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isActive) {
      const ctx = createAudioContext();
      if (!ctx) return;
      audioCtxRef.current = ctx;

      const synth = getSynth(soundType);
      const trigger = () => {
        if (!audioCtxRef.current) return;
        resumeCtx(audioCtxRef.current);
        synth(audioCtxRef.current, audioCtxRef.current.currentTime);
      };

      trigger();
      intervalRef.current = setInterval(trigger, 900);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [isActive, soundType]);
}

/* ============================================================
   useSoundPreview — Preview on Sounds screen & Create screen
   ============================================================ */
export function useSoundPreview() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const stopTimerRef = useRef<NodeJS.Timeout | null>(null);

  const stopPreview = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setPlayingId(null);
  }, []);

  const playPreview = useCallback((soundId: string) => {
    stopPreview();

    const ctx = createAudioContext();
    if (!ctx) return;
    audioCtxRef.current = ctx;
    setPlayingId(soundId);

    const synth = getSynth(soundId);
    const trigger = () => {
      if (!audioCtxRef.current) return;
      resumeCtx(audioCtxRef.current);
      synth(audioCtxRef.current, audioCtxRef.current.currentTime);
    };

    trigger();
    intervalRef.current = setInterval(trigger, 900);

    // Auto-stop after 4 seconds
    stopTimerRef.current = setTimeout(stopPreview, 4000);
  }, [stopPreview]);

  return { playingId, playPreview, stopPreview };
}
