import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

const STORAGE_KEY = 'clauseradar.sound';

interface SoundContextValue {
  enabled: boolean;
  toggleSound: () => void;
  /** Subtle radar sonar ping (e.g. clicking the radar or selecting a demo clause). */
  playPing: () => void;
  /** Soft UI tick (buttons, toggles, step selection). */
  playClick: () => void;
  /** Smooth two-tone chime (palette or theme switch). */
  playSwitch: () => void;
  /** Crisp confirmation harmonic (copy success). */
  playCopy: () => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);

function readInitialEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

export function SoundProvider({ children }: { children: ReactNode }) {
  // Always opt-in (muted by default)
  const [enabled, setEnabled] = useState<boolean>(readInitialEnabled);
  const ctxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
    } catch {
      // ignore storage quota errors
    }
  }, [enabled]);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => undefined);
        ctxRef.current = null;
      }
    };
  }, []);

  const ensureContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => undefined);
    }
    return ctxRef.current;
  }, []);

  const playTone = useCallback(
    (
      freqStart: number,
      freqEnd: number,
      duration: number,
      volume: number,
      type: OscillatorType = 'sine',
      delay = 0
    ) => {
      const ctx = ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    },
    [ensureContext]
  );

  const playPing = useCallback(() => {
    if (!enabled) return;
    playTone(880, 1320, 0.28, 0.032, 'sine');
    playTone(1320, 990, 0.36, 0.016, 'sine', 0.06);
  }, [enabled, playTone]);

  const playClick = useCallback(() => {
    if (!enabled) return;
    playTone(520, 320, 0.055, 0.024, 'triangle');
  }, [enabled, playTone]);

  const playSwitch = useCallback(() => {
    if (!enabled) return;
    playTone(460, 620, 0.09, 0.024, 'sine');
    playTone(690, 820, 0.12, 0.018, 'sine', 0.055);
  }, [enabled, playTone]);

  const playCopy = useCallback(() => {
    if (!enabled) return;
    playTone(660, 660, 0.08, 0.025, 'sine');
    playTone(990, 1175, 0.15, 0.022, 'sine', 0.07);
  }, [enabled, playTone]);

  const toggleSound = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      if (next) {
        // Immediate gentle confirmation ping when enabling sound
        window.setTimeout(() => {
          playTone(620, 880, 0.12, 0.028, 'sine');
        }, 10);
      }
      return next;
    });
  }, [playTone]);

  const value = useMemo<SoundContextValue>(
    () => ({ enabled, toggleSound, playPing, playClick, playSwitch, playCopy }),
    [enabled, toggleSound, playPing, playClick, playSwitch, playCopy]
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound(): SoundContextValue {
  const ctx = useContext(SoundContext);
  if (!ctx) {
    return {
      enabled: false,
      toggleSound: () => undefined,
      playPing: () => undefined,
      playClick: () => undefined,
      playSwitch: () => undefined,
      playCopy: () => undefined,
    };
  }
  return ctx;
}
