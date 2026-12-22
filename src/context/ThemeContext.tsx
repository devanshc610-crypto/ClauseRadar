import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type Theme = 'dark' | 'light';
export type ColorPalette = 'crimson' | 'cyber' | 'solar' | 'cobalt';

export interface PaletteMeta {
  id: ColorPalette;
  label: string;
  description: string;
  /** Primary & secondary swatch colors [accentA, accentB] for dark mode */
  darkSwatches: [string, string];
  /** Primary & secondary swatch colors [accentA, accentB] for light mode */
  lightSwatches: [string, string];
  /** RGB triplets for canvas particles, links, halo & ripples */
  darkCanvas: {
    dots: string[];
    link: string;
    cursorLink: string;
    halo: [string, string];
    ripple: string;
    ambientWave: string;
  };
  lightCanvas: {
    dots: string[];
    link: string;
    cursorLink: string;
    halo: [string, string];
    ripple: string;
    ambientWave: string;
  };
}

export const PALETTES: readonly PaletteMeta[] = [
  {
    id: 'cyber',
    label: 'Cyan Emerald',
    description: 'Precision teal & signal green',
    darkSwatches: ['#06b6d4', '#34e5a6'],
    lightSwatches: ['#0284c7', '#059669'],
    darkCanvas: {
      dots: ['34, 211, 238', '52, 229, 166', '6, 182, 212', '16, 185, 129', '103, 232, 249'],
      link: '34, 211, 238',
      cursorLink: '52, 229, 166',
      halo: ['rgba(34, 211, 238, 0.2)', 'rgba(52, 229, 166, 0.08)'],
      ripple: '34, 211, 238',
      ambientWave: '16, 185, 129',
    },
    lightCanvas: {
      dots: ['2, 132, 199', '5, 150, 105', '8, 145, 178', '13, 148, 136', '14, 165, 233'],
      link: '2, 132, 199',
      cursorLink: '5, 150, 105',
      halo: ['rgba(2, 132, 199, 0.12)', 'rgba(5, 150, 105, 0.05)'],
      ripple: '2, 132, 199',
      ambientWave: '5, 150, 105',
    },
  },
  {
    id: 'crimson',
    label: 'Crimson Violet',
    description: 'Obsidian purple & hot red',
    darkSwatches: ['#a855f7', '#ff2e4c'],
    lightSwatches: ['#6d28d9', '#d9143f'],
    darkCanvas: {
      dots: ['255, 46, 76', '225, 29, 116', '168, 85, 247', '192, 132, 252', '255, 112, 138'],
      link: '192, 132, 252',
      cursorLink: '255, 58, 92',
      halo: ['rgba(255, 46, 76, 0.22)', 'rgba(168, 85, 247, 0.08)'],
      ripple: '255, 46, 76',
      ambientWave: '168, 85, 247',
    },
    lightCanvas: {
      dots: ['109, 40, 217', '159, 18, 57', '225, 29, 72', '124, 58, 237', '190, 24, 93'],
      link: '109, 40, 217',
      cursorLink: '225, 29, 72',
      halo: ['rgba(225, 29, 72, 0.12)', 'rgba(109, 40, 217, 0.05)'],
      ripple: '190, 24, 93',
      ambientWave: '109, 40, 217',
    },
  },
  {
    id: 'solar',
    label: 'Amber Rose',
    description: 'Volcanic gold & warm rose',
    darkSwatches: ['#f59e0b', '#f43f5e'],
    lightSwatches: ['#d97706', '#e11d48'],
    darkCanvas: {
      dots: ['245, 158, 11', '244, 63, 94', '251, 191, 36', '251, 113, 133', '249, 115, 22'],
      link: '251, 191, 36',
      cursorLink: '244, 63, 94',
      halo: ['rgba(244, 63, 94, 0.2)', 'rgba(245, 158, 11, 0.09)'],
      ripple: '245, 158, 11',
      ambientWave: '244, 63, 94',
    },
    lightCanvas: {
      dots: ['217, 119, 6', '225, 29, 72', '180, 83, 9', '190, 18, 60', '234, 88, 12'],
      link: '217, 119, 6',
      cursorLink: '225, 29, 72',
      halo: ['rgba(217, 119, 6, 0.12)', 'rgba(225, 29, 72, 0.05)'],
      ripple: '225, 29, 72',
      ambientWave: '217, 119, 6',
    },
  },
  {
    id: 'cobalt',
    label: 'Cobalt Aurora',
    description: 'Electric sapphire & indigo',
    darkSwatches: ['#3b82f6', '#a78bfa'],
    lightSwatches: ['#2563eb', '#4f46e5'],
    darkCanvas: {
      dots: ['59, 130, 246', '96, 165, 250', '139, 92, 246', '167, 139, 250', '56, 189, 248'],
      link: '96, 165, 250',
      cursorLink: '139, 92, 246',
      halo: ['rgba(59, 130, 246, 0.22)', 'rgba(139, 92, 246, 0.09)'],
      ripple: '59, 130, 246',
      ambientWave: '139, 92, 246',
    },
    lightCanvas: {
      dots: ['37, 99, 235', '79, 70, 229', '29, 78, 216', '109, 40, 217', '2, 132, 199'],
      link: '37, 99, 235',
      cursorLink: '79, 70, 229',
      halo: ['rgba(37, 99, 235, 0.12)', 'rgba(79, 70, 229, 0.05)'],
      ripple: '37, 99, 235',
      ambientWave: '79, 70, 229',
    },
  },
] as const;

export const PALETTE_BY_ID: Record<ColorPalette, PaletteMeta> = PALETTES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ColorPalette, PaletteMeta>
);

export interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  palette: ColorPalette;
  paletteMeta: PaletteMeta;
  setPalette: (palette: ColorPalette) => void;
  cyclePalette: () => void;
}

const THEME_KEY = 'clauseradar.theme';
const PALETTE_KEY = 'clauseradar.palette';

const VALID_PALETTES: readonly ColorPalette[] = ['cyber', 'crimson', 'solar', 'cobalt'];

function readInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';
  const attr = document.documentElement.dataset.theme;
  if (attr === 'light' || attr === 'dark') return attr;
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // Ignore storage access errors
  }
  return 'dark';
}

function readInitialPalette(): ColorPalette {
  if (typeof window === 'undefined') return 'cyber';
  const attr = document.documentElement.dataset.palette;
  if (attr && (VALID_PALETTES as readonly string[]).includes(attr)) return attr as ColorPalette;
  try {
    const stored = window.localStorage.getItem(PALETTE_KEY);
    if (stored && (VALID_PALETTES as readonly string[]).includes(stored)) {
      return stored as ColorPalette;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'cyber';
}

function applyThemeToDocument(theme: Theme, palette: ColorPalette): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.palette = palette;
  document.documentElement.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    const bgMap =
      theme === 'light'
        ? { cyber: '#f1f8fa', crimson: '#f6f2fa', solar: '#fcf6f2', cobalt: '#f2f5fc' }
        : { cyber: '#010406', crimson: '#020104', solar: '#050202', cobalt: '#020309' };
    meta.setAttribute('content', bgMap[palette]);
  }
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(() => readInitialTheme());
  const [palette, setPaletteState] = useState<ColorPalette>(() => readInitialPalette());

  useEffect(() => {
    applyThemeToDocument(theme, palette);
    try {
      window.localStorage.setItem(THEME_KEY, theme);
      window.localStorage.setItem(PALETTE_KEY, palette);
    } catch {
      // Ignore storage quota or restricted-context errors
    }
  }, [theme, palette]);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setPalette = useCallback((next: ColorPalette) => {
    setPaletteState(next);
  }, []);

  const cyclePalette = useCallback(() => {
    setPaletteState((prev) => {
      const idx = VALID_PALETTES.indexOf(prev);
      return VALID_PALETTES[(idx + 1) % VALID_PALETTES.length];
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      toggleTheme,
      setTheme,
      palette,
      paletteMeta: PALETTE_BY_ID[palette],
      setPalette,
      cyclePalette,
    }),
    [theme, toggleTheme, setTheme, palette, setPalette, cyclePalette]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a <ThemeProvider>.');
  }
  return ctx;
}
