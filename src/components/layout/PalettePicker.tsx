import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Palette } from 'lucide-react';
import { PALETTES, useTheme, type ColorPalette } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { useSound } from '../../context/SoundContext';

export interface PalettePickerProps {
  /** Compact inline row for mobile drawer instead of popover */
  inline?: boolean;
  className?: string;
}

export function PalettePicker({ inline = false, className = '' }: PalettePickerProps) {
  const { theme, palette, paletteMeta, setPalette } = useTheme();
  const { showToast } = useToast();
  const { playSwitch } = useSound();
  const shouldReduceMotion = useReducedMotion();
  const isLight = theme === 'light';
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || inline) return;
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, inline]);

  const handleSelect = (id: ColorPalette, label: string) => {
    playSwitch();
    setPalette(id);
    setOpen(false);
    showToast(`Color theme: ${label}`, 'info');
  };

  if (inline) {
    return (
      <div className={`space-y-2 ${className}`}>
        <div
          className={`flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] ${
            isLight ? 'text-[#524066]' : 'text-[#a99cb8]'
          }`}
        >
          <Palette className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Color Theme</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {PALETTES.map((p) => {
            const swatches = isLight ? p.lightSwatches : p.darkSwatches;
            const active = p.id === palette;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelect(p.id, p.label)}
                className={`relative flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-heading font-medium transition-colors cursor-pointer ${
                  active
                    ? isLight
                      ? 'border-transparent text-[#190e24]'
                      : 'border-transparent text-white'
                    : isLight
                      ? 'border-[#5b2182]/14 bg-white/65 text-[#524066]'
                      : 'border-white/10 bg-white/[0.03] text-[#a99cb8]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="palette-active-pill-mobile"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-xl border"
                    style={{
                      borderColor: 'var(--brand-b)',
                      backgroundColor: isLight ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.09)',
                      boxShadow: '0 6px 18px -8px rgba(var(--brand-rgb-b), 0.5)',
                    }}
                  />
                )}
                <span
                  aria-hidden="true"
                  className="relative z-10 h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-white/25"
                  style={{ background: `linear-gradient(135deg, ${swatches[0]}, ${swatches[1]})` }}
                />
                <span className="relative z-10 truncate">{p.label.split(' ')[0]}</span>
                {active && <Check className="relative z-10 ml-auto h-3.5 w-3.5 shrink-0 text-[var(--brand-b)]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const activeSwatches = isLight ? paletteMeta.lightSwatches : paletteMeta.darkSwatches;

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Color theme: ${paletteMeta.label}. Click to change palette.`}
        title={`Color theme: ${paletteMeta.label}`}
        className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border cursor-pointer transition-all duration-200 ${
          isLight
            ? 'border-[#5b2182]/16 bg-white/85 hover:border-[var(--brand-a)] hover:bg-white shadow-[0_6px_18px_-12px_rgba(45,18,64,0.3)]'
            : 'border-[var(--glass-border)] bg-[#0d0714]/82 hover:border-[var(--brand-b)] hover:bg-white/[0.08]'
        }`}
      >
        <span
          aria-hidden="true"
          className="h-4.5 w-4.5 rounded-full ring-1 ring-white/30 transition-transform duration-200 hover:scale-110"
          style={{
            background: `linear-gradient(135deg, ${activeSwatches[0]} 0%, ${activeSwatches[1]} 100%)`,
            boxShadow: `0 0 12px -2px ${activeSwatches[1]}aa`,
          }}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label="Choose color theme"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className={`absolute right-0 mt-2.5 w-56 rounded-2xl border p-2 backdrop-blur-2xl z-50 ${
              isLight
                ? 'border-[#5b2182]/16 bg-white/95 text-[#190e24] shadow-[0_22px_50px_-18px_rgba(45,18,64,0.3)]'
                : 'border-[var(--glass-border)] bg-[#0a0511]/95 text-[#f4eff8] shadow-[0_24px_60px_-18px_rgba(0,0,0,0.92)]'
            }`}
          >
            <p
              className={`px-2.5 pt-1 pb-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] ${
                isLight ? 'text-[#75618a]' : 'text-[#a99cb8]'
              }`}
            >
              Color Theme
            </p>
            <div className="space-y-1">
              {PALETTES.map((p) => {
                const swatches = isLight ? p.lightSwatches : p.darkSwatches;
                const active = p.id === palette;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    onClick={() => handleSelect(p.id, p.label)}
                    className={`relative flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors cursor-pointer ${
                      active
                        ? isLight
                          ? 'text-[#190e24]'
                          : 'text-white'
                        : isLight
                          ? 'text-[#312042] hover:bg-[#5b2182]/[0.06]'
                          : 'text-[#e2d5f0] hover:bg-white/[0.05]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="palette-active-row-desktop"
                        transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-xl border"
                        style={{
                          borderColor: 'rgba(var(--brand-rgb-b), 0.45)',
                          backgroundColor: isLight ? 'rgba(243, 237, 249, 0.95)' : 'rgba(255, 255, 255, 0.08)',
                        }}
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className="relative z-10 h-4 w-4 shrink-0 rounded-full ring-1 ring-white/25"
                      style={{
                        background: `linear-gradient(135deg, ${swatches[0]} 0%, ${swatches[1]} 100%)`,
                      }}
                    >
                      {active && (
                        <motion.span
                          layoutId="palette-active-ring-desktop"
                          transition={{ type: 'spring', stiffness: 460, damping: 30 }}
                          aria-hidden="true"
                          className="absolute -inset-1 rounded-full border-2"
                          style={{ borderColor: swatches[1] }}
                        />
                      )}
                    </span>
                    <div className="relative z-10 min-w-0 flex-1 leading-tight">
                      <p className="font-heading text-xs font-semibold truncate">{p.label}</p>
                      <p
                        className={`text-[10.5px] truncate ${
                          isLight ? 'text-[#75618a]' : 'text-[#a99cb8]'
                        }`}
                      >
                        {p.description}
                      </p>
                    </div>
                    {active && (
                      <Check
                        className="relative z-10 h-3.5 w-3.5 shrink-0"
                        style={{ color: swatches[1] }}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
