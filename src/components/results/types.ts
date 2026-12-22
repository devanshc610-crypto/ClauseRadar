import type {
  ClauseStance,
  SemanticGradeColorKey,
  SemanticRiskLevel,
} from '../../lib/semantic';
import type { Theme } from '../../context/ThemeContext';

export type SeverityFilter = 'all' | SemanticRiskLevel;
export type SeverityKey = SemanticRiskLevel;

export interface SeverityStyle {
  key: SeverityKey;
  label: string;
  shortLabel: string;
  color: string;
  hex: string;
  dimBg: string;
  border: string;
  activeBorder: string;
  glow: string;
  markBg: string;
  description: string;
}

export const SEVERITY_STYLES: Record<SeverityKey, SeverityStyle> = {
  high: {
    key: 'high',
    label: 'High Risk',
    shortLabel: 'High',
    color: 'var(--high)',
    hex: '#ff3b5c',
    dimBg: 'rgba(255, 59, 92, 0.13)',
    border: 'rgba(255, 59, 92, 0.3)',
    activeBorder: 'rgba(255, 59, 92, 0.78)',
    glow: 'rgba(255, 59, 92, 0.38)',
    markBg: 'rgba(255, 59, 92, 0.22)',
    description: 'Confirmed commercial sales, ad-network sharing, or unencrypted practices',
  },
  medium: {
    key: 'medium',
    label: 'Medium Risk',
    shortLabel: 'Medium',
    color: 'var(--medium)',
    hex: '#ffb020',
    dimBg: 'rgba(255, 176, 32, 0.12)',
    border: 'rgba(255, 176, 32, 0.3)',
    activeBorder: 'rgba(255, 176, 32, 0.76)',
    glow: 'rgba(255, 176, 32, 0.34)',
    markBg: 'rgba(255, 176, 32, 0.22)',
    description: 'Conditional sharing, indefinite retention, or broader data usage',
  },
  low: {
    key: 'low',
    label: 'Low Risk',
    shortLabel: 'Low',
    color: 'var(--low)',
    hex: '#a78bfa',
    dimBg: 'rgba(167, 139, 250, 0.12)',
    border: 'rgba(167, 139, 250, 0.28)',
    activeBorder: 'rgba(167, 139, 250, 0.74)',
    glow: 'rgba(167, 139, 250, 0.3)',
    markBg: 'rgba(167, 139, 250, 0.22)',
    description: 'Routine operational disclosures or exception-qualified commitments',
  },
  safe: {
    key: 'safe',
    label: 'Protective',
    shortLabel: 'Protective',
    color: 'var(--safe)',
    hex: '#34e5a6',
    dimBg: 'rgba(52, 229, 166, 0.12)',
    border: 'rgba(52, 229, 166, 0.3)',
    activeBorder: 'rgba(52, 229, 166, 0.76)',
    glow: 'rgba(52, 229, 166, 0.34)',
    markBg: 'rgba(52, 229, 166, 0.22)',
    description: 'Explicit negation of risky practices, encryption, or user rights',
  },
  uncertain: {
    key: 'uncertain',
    label: 'Uncertain',
    shortLabel: 'Uncertain',
    color: '#94a3b8',
    hex: '#94a3b8',
    dimBg: 'rgba(148, 163, 184, 0.1)',
    border: 'rgba(148, 163, 184, 0.24)',
    activeBorder: 'rgba(148, 163, 184, 0.65)',
    glow: 'rgba(148, 163, 184, 0.22)',
    markBg: 'rgba(148, 163, 184, 0.2)',
    description: 'Insufficient or mixed NLI evidence — left neutral (0 pts)',
  },
};

export const SEVERITY_STYLES_LIGHT: Record<SeverityKey, SeverityStyle> = {
  high: {
    key: 'high',
    label: 'High Risk',
    shortLabel: 'High',
    color: 'var(--high)',
    hex: '#be123c',
    dimBg: 'rgba(217, 20, 63, 0.08)',
    border: 'rgba(217, 20, 63, 0.26)',
    activeBorder: 'rgba(190, 18, 60, 0.68)',
    glow: 'rgba(217, 20, 63, 0.18)',
    markBg: 'rgba(217, 20, 63, 0.14)',
    description: 'Confirmed commercial sales, ad-network sharing, or unencrypted practices',
  },
  medium: {
    key: 'medium',
    label: 'Medium Risk',
    shortLabel: 'Medium',
    color: 'var(--medium)',
    hex: '#b45309',
    dimBg: 'rgba(180, 83, 9, 0.08)',
    border: 'rgba(180, 83, 9, 0.26)',
    activeBorder: 'rgba(180, 83, 9, 0.68)',
    glow: 'rgba(180, 83, 9, 0.16)',
    markBg: 'rgba(180, 83, 9, 0.14)',
    description: 'Conditional sharing, indefinite retention, or broader data usage',
  },
  low: {
    key: 'low',
    label: 'Low Risk',
    shortLabel: 'Low',
    color: 'var(--low)',
    hex: '#6d28d9',
    dimBg: 'rgba(109, 40, 217, 0.08)',
    border: 'rgba(109, 40, 217, 0.24)',
    activeBorder: 'rgba(109, 40, 217, 0.64)',
    glow: 'rgba(109, 40, 217, 0.16)',
    markBg: 'rgba(109, 40, 217, 0.12)',
    description: 'Routine operational disclosures or exception-qualified commitments',
  },
  safe: {
    key: 'safe',
    label: 'Protective',
    shortLabel: 'Protective',
    color: 'var(--safe)',
    hex: '#047857',
    dimBg: 'rgba(4, 120, 87, 0.08)',
    border: 'rgba(4, 120, 87, 0.26)',
    activeBorder: 'rgba(4, 120, 87, 0.66)',
    glow: 'rgba(4, 120, 87, 0.16)',
    markBg: 'rgba(4, 120, 87, 0.14)',
    description: 'Explicit negation of risky practices, encryption, or user rights',
  },
  uncertain: {
    key: 'uncertain',
    label: 'Uncertain',
    shortLabel: 'Uncertain',
    color: '#475569',
    hex: '#475569',
    dimBg: 'rgba(71, 85, 105, 0.07)',
    border: 'rgba(71, 85, 105, 0.24)',
    activeBorder: 'rgba(71, 85, 105, 0.6)',
    glow: 'rgba(71, 85, 105, 0.14)',
    markBg: 'rgba(71, 85, 105, 0.12)',
    description: 'Insufficient or mixed NLI evidence — left neutral (0 pts)',
  },
};

export function getSeverityStyles(theme: Theme): Record<SeverityKey, SeverityStyle> {
  return theme === 'light' ? SEVERITY_STYLES_LIGHT : SEVERITY_STYLES;
}

export const STANCE_BADGE_STYLES: Record<
  ClauseStance,
  { color: string; bg: string; border: string }
> = {
  confirmed_practice: {
    color: '#ff9aaa',
    bg: 'rgba(255, 59, 92, 0.12)',
    border: 'rgba(255, 59, 92, 0.3)',
  },
  protective_commitment: {
    color: '#8ef0cc',
    bg: 'rgba(52, 229, 166, 0.12)',
    border: 'rgba(52, 229, 166, 0.3)',
  },
  conditional_ambiguous: {
    color: '#ffd88a',
    bg: 'rgba(255, 176, 32, 0.12)',
    border: 'rgba(255, 176, 32, 0.3)',
  },
  uncertain: {
    color: '#cbd5e1',
    bg: 'rgba(148, 163, 184, 0.1)',
    border: 'rgba(148, 163, 184, 0.28)',
  },
};

export const STANCE_BADGE_STYLES_LIGHT: Record<
  ClauseStance,
  { color: string; bg: string; border: string }
> = {
  confirmed_practice: {
    color: '#9f1239',
    bg: 'rgba(217, 20, 63, 0.08)',
    border: 'rgba(217, 20, 63, 0.26)',
  },
  protective_commitment: {
    color: '#065f46',
    bg: 'rgba(4, 120, 87, 0.09)',
    border: 'rgba(4, 120, 87, 0.26)',
  },
  conditional_ambiguous: {
    color: '#92400e',
    bg: 'rgba(180, 83, 9, 0.09)',
    border: 'rgba(180, 83, 9, 0.26)',
  },
  uncertain: {
    color: '#334155',
    bg: 'rgba(71, 85, 105, 0.08)',
    border: 'rgba(71, 85, 105, 0.24)',
  },
};

export function getStanceBadgeStyles(
  theme: Theme
): Record<ClauseStance, { color: string; bg: string; border: string }> {
  return theme === 'light' ? STANCE_BADGE_STYLES_LIGHT : STANCE_BADGE_STYLES;
}

export const GRADE_PALETTE: Record<
  SemanticGradeColorKey,
  { color: string; hex: string; glow: string; dimBg: string; border: string }
> = {
  safe: {
    color: 'var(--safe)',
    hex: '#34e5a6',
    glow: 'rgba(52, 229, 166, 0.45)',
    dimBg: 'rgba(52, 229, 166, 0.12)',
    border: 'rgba(52, 229, 166, 0.34)',
  },
  medium: {
    color: 'var(--medium)',
    hex: '#ffb020',
    glow: 'rgba(255, 176, 32, 0.42)',
    dimBg: 'rgba(255, 176, 32, 0.12)',
    border: 'rgba(255, 176, 32, 0.34)',
  },
  high: {
    color: 'var(--high)',
    hex: '#ff3b5c',
    glow: 'rgba(255, 59, 92, 0.48)',
    dimBg: 'rgba(255, 59, 92, 0.13)',
    border: 'rgba(255, 59, 92, 0.36)',
  },
};

export const GRADE_PALETTE_LIGHT: Record<
  SemanticGradeColorKey,
  { color: string; hex: string; glow: string; dimBg: string; border: string }
> = {
  safe: {
    color: 'var(--safe)',
    hex: '#047857',
    glow: 'rgba(4, 120, 87, 0.24)',
    dimBg: 'rgba(4, 120, 87, 0.09)',
    border: 'rgba(4, 120, 87, 0.3)',
  },
  medium: {
    color: 'var(--medium)',
    hex: '#b45309',
    glow: 'rgba(180, 83, 9, 0.24)',
    dimBg: 'rgba(180, 83, 9, 0.09)',
    border: 'rgba(180, 83, 9, 0.3)',
  },
  high: {
    color: 'var(--high)',
    hex: '#be123c',
    glow: 'rgba(217, 20, 63, 0.24)',
    dimBg: 'rgba(217, 20, 63, 0.09)',
    border: 'rgba(217, 20, 63, 0.3)',
  },
};

export function getGradePalette(
  theme: Theme
): Record<
  SemanticGradeColorKey,
  { color: string; hex: string; glow: string; dimBg: string; border: string }
> {
  return theme === 'light' ? GRADE_PALETTE_LIGHT : GRADE_PALETTE;
}

export function formatAnalyzedTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Just now';
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function buildReportFilename(iso: string): string {
  const date = new Date(iso);
  const stamp = Number.isNaN(date.getTime())
    ? new Date().toISOString().slice(0, 10)
    : date.toISOString().slice(0, 10);
  return `clauseradar-semantic-report-${stamp}.txt`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function downloadTextFile(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
