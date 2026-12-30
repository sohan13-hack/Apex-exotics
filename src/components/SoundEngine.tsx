import { useState, useRef, useEffect, useCallback } from 'react';
import { Volume2, VolumeX, Play } from 'lucide-react';

interface SoundEngineProps {
  currentCarName: string;
  soundProfile: {
    baseFreq: number;
    maxFreq: number;
    harmonics: number;
    type: 'v6' | 'v8' | 'v12' | 'w16' | 'flat6' | 'flat-v8';
  };
}

export function SoundEngine({ currentCarName, soundProfile }: SoundEngineProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRevving, setIsRevving] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const stopTimerRef = useRef<number | null>(null);
  const revTimerRef = useRef<number | null>(null);

  const stopSound = useCallback(() => {
    if (stopTimerRef.current) {
      window.clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
    if (revTimerRef.current) {
      window.clearTimeout(revTimerRef.current);
      revTimerRef.current = null;
    }

    const osc = oscRef.current;
    const gain = gainRef.current;
    const filter = filterRef.current;
    const ctx = audioCtxRef.current;

    oscRef.current = null;
    gainRef.current = null;
    filterRef.current = null;

    if (osc && ctx) {
      try {
        gain?.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03);
        stopTimerRef.current = window.setTimeout(() => {
          try {
            osc.stop();
            osc.disconnect();
            filter?.disconnect();
            gain?.disconnect();
          } catch {
            // Already stopped
          }
          stopTimerRef.current = null;
        }, 120);
      } catch {
        // Ignore teardown noise
      }
    }
    setIsPlaying(false);
    setIsRevving(false);
  }, []);

  useEffect(() => {
    return () => {
      stopSound();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [stopSound]);

  // Keep engine note synced when scrolling between cars while audio is active
  useEffect(() => {
    const ctx = audioCtxRef.current;
    const osc = oscRef.current;
    const filter = filterRef.current;
    if (!isPlaying || !ctx || !osc || !filter) return;

    osc.type = soundProfile.type === 'v6' ? 'triangle' : 'sawtooth';
    osc.frequency.setTargetAtTime(soundProfile.baseFreq, ctx.currentTime, 0.08);
    filter.frequency.setTargetAtTime(soundProfile.baseFreq * 2.5, ctx.currentTime, 0.08);
  }, [isPlaying, soundProfile]);

  const startSound = () => {
    try {
      if (stopTimerRef.current) {
        window.clearTimeout(stopTimerRef.current);
        stopTimerRef.current = null;
      }

      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtxRef.current = new AudioContextClass();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }

      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = soundProfile.type === 'v6' ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(soundProfile.baseFreq, ctx.currentTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(soundProfile.baseFreq * 2.5, ctx.currentTime);

      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.1);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      oscRef.current = osc;
      gainRef.current = gain;
      filterRef.current = filter;

      setIsPlaying(true);
    } catch (err) {
      console.error('Audio error:', err);
    }
  };

  const toggleSound = () => {
    if (isPlaying) {
      stopSound();
    } else {
      startSound();
    }
  };

  const handleRev = () => {
    if (!isPlaying) {
      startSound();
    }
    if (!oscRef.current || !audioCtxRef.current || !filterRef.current) return;

    if (revTimerRef.current) {
      window.clearTimeout(revTimerRef.current);
    }

    setIsRevving(true);
    const ctx = audioCtxRef.current;
    const osc = oscRef.current;
    const filter = filterRef.current;
    const now = ctx.currentTime;

    osc.frequency.cancelScheduledValues(now);
    osc.frequency.setValueAtTime(soundProfile.baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(soundProfile.maxFreq, now + 0.4);
    osc.frequency.exponentialRampToValueAtTime(soundProfile.baseFreq * 1.2, now + 0.9);

    filter.frequency.cancelScheduledValues(now);
    filter.frequency.setValueAtTime(soundProfile.baseFreq * 2, now);
    filter.frequency.exponentialRampToValueAtTime(soundProfile.maxFreq * 1.8, now + 0.4);
    filter.frequency.exponentialRampToValueAtTime(soundProfile.baseFreq * 2.5, now + 0.9);

    revTimerRef.current = window.setTimeout(() => {
      setIsRevving(false);
      revTimerRef.current = null;
    }, 900);
  };

  return (
    <div className="flex items-center gap-2 bg-neutral-900/95 border border-red-500/30 backdrop-blur-md px-3 py-1.5 rounded-full shadow-lg text-white text-xs">
      <button
        type="button"
        onClick={toggleSound}
        aria-label={isPlaying ? `Mute ${currentCarName} exhaust sound` : `Play ${currentCarName} exhaust sound`}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium transition-all ${
          isPlaying ? 'bg-red-600 text-white shadow-md shadow-red-600/50' : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
        }`}
        title={isPlaying ? `Mute ${currentCarName} Exhaust Sound` : `Enable ${currentCarName} Simulated Exhaust Sound`}
      >
        {isPlaying ? <Volume2 className="w-3.5 h-3.5 animate-pulse text-red-200" /> : <VolumeX className="w-3.5 h-3.5" />}
        <span className="hidden sm:inline">{isPlaying ? 'Sound ON' : 'Sound OFF'}</span>
      </button>

      {isPlaying && (
        <button
          type="button"
          onClick={handleRev}
          className={`flex items-center gap-1 px-3 py-1 rounded-full font-semibold transition-all ${
            isRevving
              ? 'bg-amber-500 text-black scale-105 shadow-md shadow-amber-500/50'
              : 'bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/40'
          }`}
        >
          <Play className="w-3 h-3 fill-current" />
          <span>{isRevving ? 'REVVING...' : 'REV ENGINE'}</span>
        </button>
      )}
    </div>
  );
}
