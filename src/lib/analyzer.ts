export type RiskCategory = 'high' | 'medium' | 'safe';
export type GradeColorKey = 'safe' | 'medium' | 'high';

export interface KeywordCategoryConfig {
  label: string;
  weight: number;
  colorVar: string;
  terms: readonly string[];
}

export const KEYWORD_DB: Record<RiskCategory, KeywordCategoryConfig> = {
  high: {
    label: 'High Risk',
    weight: 12,
    colorVar: 'var(--high)',
    terms: ['sell your data', 'third-party sharing', 'tracking', 'unencrypted'],
  },
  medium: {
    label: 'Medium Risk',
    weight: 5,
    colorVar: 'var(--medium)',
    terms: ['marketing', 'advertisers', 'location data'],
  },
  safe: {
    label: 'Positive',
    weight: 4,
    colorVar: 'var(--safe)',
    terms: ['encrypted', 'do not sell', 'opt-out'],
  },
};

export interface TermMeta {
  term: string;
  category: RiskCategory;
  categoryLabel: string;
  explanation: string;
  interpretation: string;
  weightImpact: string;
}

export const TERM_METADATA: Record<string, TermMeta> = {
  'sell your data': {
    term: 'sell your data',
    category: 'high',
    categoryLabel: 'High Risk',
    explanation:
      'Indicates explicit language referencing the commercial sale or monetization of personal information.',
    interpretation:
      'Check the surrounding clause carefully — negation phrases (such as "we do not sell your data") are also flagged by keyword-frequency matching and should be read in context.',
    weightImpact: '-12 pts per match',
  },
  'third-party sharing': {
    term: 'third-party sharing',
    category: 'high',
    categoryLabel: 'High Risk',
    explanation:
      'Signals disclosure of collected personal data to external companies, partners, or vendors.',
    interpretation:
      'Review which categories of third parties receive data, whether they are service providers bound by contract, and whether sharing can be limited.',
    weightImpact: '-12 pts per match',
  },
  tracking: {
    term: 'tracking',
    category: 'high',
    categoryLabel: 'High Risk',
    explanation:
      'Refers to monitoring user behavior across pages, sessions, devices, or external services (e.g. cookies, pixels, telemetry).',
    interpretation:
      'Determine whether tracking is strictly necessary for site functionality or used for cross-site profiling and behavioral analytics.',
    weightImpact: '-12 pts per match',
  },
  unencrypted: {
    term: 'unencrypted',
    category: 'high',
    categoryLabel: 'High Risk',
    explanation:
      'Mentions data stored or transmitted without cryptographic protection.',
    interpretation:
      'Verify whether the policy is warning against unencrypted channels or describing a specific data flow that lacks encryption at rest or in transit.',
    weightImpact: '-12 pts per match',
  },
  marketing: {
    term: 'marketing',
    category: 'medium',
    categoryLabel: 'Medium Risk',
    explanation:
      'Indicates personal data may be used for promotional outreach, email campaigns, or audience targeting.',
    interpretation:
      'Look for clear unsubscribe options, consent requirements, and whether marketing profiles are shared with external platforms.',
    weightImpact: '-5 pts per match',
  },
  advertisers: {
    term: 'advertisers',
    category: 'medium',
    categoryLabel: 'Medium Risk',
    explanation:
      'References external advertising networks, sponsors, or demand-side partners.',
    interpretation:
      'Check what identifiers or interest segments advertisers receive and whether ad personalization can be disabled.',
    weightImpact: '-5 pts per match',
  },
  'location data': {
    term: 'location data',
    category: 'medium',
    categoryLabel: 'Medium Risk',
    explanation:
      'Signals collection or processing of geographic position, IP-derived location, or GPS coordinates.',
    interpretation:
      'Distinguish between coarse city-level location and precise continuous GPS tracking, and confirm how long location history is retained.',
    weightImpact: '-5 pts per match',
  },
  encrypted: {
    term: 'encrypted',
    category: 'safe',
    categoryLabel: 'Positive',
    explanation:
      'Indicates cryptographic protection of personal information in transit or at rest.',
    interpretation:
      'Stronger policies specify encryption standards (e.g. TLS 1.3, AES-256) and clarify which data categories are covered.',
    weightImpact: '+4 pts per match (capped at +20)',
  },
  'do not sell': {
    term: 'do not sell',
    category: 'safe',
    categoryLabel: 'Positive',
    explanation:
      'Signals a commitment or statutory disclosure stating personal data is not sold.',
    interpretation:
      'Confirm whether the commitment covers all users or only residents of specific jurisdictions, and whether "sharing" for ads is excluded too.',
    weightImpact: '+4 pts per match (capped at +20)',
  },
  'opt-out': {
    term: 'opt-out',
    category: 'safe',
    categoryLabel: 'Positive',
    explanation:
      'Indicates users are offered a control mechanism to decline certain data processing or communications.',
    interpretation:
      'Check how accessible the opt-out flow is, what it actually stops, and whether browser signals like Global Privacy Control are honored.',
    weightImpact: '+4 pts per match (capped at +20)',
  },
};

export interface FindingItem {
  term: string;
  category: RiskCategory;
  categoryLabel: string;
  count: number;
  snippets: string[];
  meta: TermMeta;
}

export interface AnalysisTotals {
  high: number;
  medium: number;
  low: number;
  safe: number;
  totalHits: number;
}

export interface ScoreBreakdown {
  baseScore: number;
  score: number;
  highPenalty: number;
  mediumPenalty: number;
  positiveBonusRaw: number;
  positiveBonus: number;
  positiveBonusCap: number;
}

export interface GradeInfo {
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  verdict: string;
  color: GradeColorKey;
}

export interface AnalysisResult {
  id: string;
  analyzedAt: string;
  rawText: string;
  fileName: string | null;
  charCount: number;
  wordCount: number;
  byCategory: Record<RiskCategory, FindingItem[]>;
  findings: FindingItem[];
  totals: AnalysisTotals;
  breakdown: ScoreBreakdown;
  score: number;
  gradeInfo: GradeInfo;
  verdictSentence: string;
  lowRiskNote: string;
}

export const LOW_RISK_NOTE =
  'The active ClauseRadar heuristic dictionary tracks High Risk, Medium Risk, and Positive signal clauses. Low Risk reports 0 unless custom rules are added.';

export const EDUCATIONAL_DISCLAIMER =
  'Keyword-frequency heuristic only — not legal advice. Built for educational / academic demonstration.';

export const SAMPLE_POLICY = `Acme Cloud Services — Privacy Policy (Sample Demonstration Document)

1. Information We Collect
We collect information you provide directly, such as your name and email address, as well as usage analytics and location data when you interact with our mobile applications.

2. How We Use Information
We may use your contact details for marketing communications, product updates, and personalized offers. With your consent, we may share aggregated insights with advertisers to measure campaign effectiveness.

3. Sharing & Tracking Technologies
Certain pages use cookies and tracking pixels to understand engagement across sessions. We restrict third-party sharing to vetted service providers, and we do not sell your data to data brokers. We never knowingly transmit passwords in an unencrypted format.

4. Security & Your Controls
All account credentials and billing records are encrypted in transit and at rest. You can exercise an opt-out preference for non-essential marketing messages or cookies at any time from your account settings.`;

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeWhitespace(input: string): string {
  return input.replace(/\s+/g, ' ').trim();
}

function extractSnippets(rawText: string, term: string, maxSnippets = 4): string[] {
  const regex = new RegExp(`\\b${escapeRegex(term)}\\b`, 'gi');
  const snippets: string[] = [];
  const seen = new Set<string>();

  let match: RegExpExecArray | null;
  while ((match = regex.exec(rawText)) !== null && snippets.length < maxSnippets) {
    const startIdx = match.index;
    const endIdx = match.index + match[0].length;

    // Expand outward to sentence boundaries or reasonable character window
    const lookbackLimit = Math.max(0, startIdx - 120);
    const lookaheadLimit = Math.min(rawText.length, endIdx + 120);

    let snippetStart = lookbackLimit;
    for (let i = startIdx - 1; i >= lookbackLimit; i--) {
      const ch = rawText[i];
      if (ch === '.' || ch === '!' || ch === '?' || ch === '\n') {
        snippetStart = i + 1;
        break;
      }
    }

    let snippetEnd = lookaheadLimit;
    for (let i = endIdx; i < lookaheadLimit; i++) {
      const ch = rawText[i];
      if (ch === '.' || ch === '!' || ch === '?' || ch === '\n') {
        snippetEnd = i + 1;
        break;
      }
    }

    let excerpt = normalizeWhitespace(rawText.slice(snippetStart, snippetEnd));
    if (snippetStart > 0 && !/^[A-Z0-9"']/.test(excerpt)) {
      excerpt = `…${excerpt}`;
    }
    if (snippetEnd < rawText.length && !/[.!?"]$/.test(excerpt)) {
      excerpt = `${excerpt}…`;
    }

    const dedupeKey = excerpt.toLowerCase();
    if (excerpt && !seen.has(dedupeKey)) {
      seen.add(dedupeKey);
      snippets.push(excerpt);
    }

    // Prevent zero-length infinite loops defensively
    if (match[0].length === 0) {
      regex.lastIndex++;
    }
  }

  return snippets;
}

export function countCharacters(text: string): number {
  return text.length;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function scoreToGrade(score: number): GradeInfo {
  if (score >= 90) return { grade: 'A', verdict: 'Strong privacy posture', color: 'safe' };
  if (score >= 75) return { grade: 'B', verdict: 'Generally favorable, minor concerns', color: 'safe' };
  if (score >= 55) return { grade: 'C', verdict: 'Mixed signals — read the fine print', color: 'medium' };
  if (score >= 35) return { grade: 'D', verdict: 'Notable privacy concerns detected', color: 'medium' };
  return { grade: 'F', verdict: 'High-risk data practices detected', color: 'high' };
}

export function buildVerdictSentence(totals: AnalysisTotals, score: number): string {
  if (totals.high === 0 && totals.medium === 0 && totals.safe === 0) {
    return 'No tracked keywords were detected — the score defaults to a neutral baseline. Consider a manual review for clauses outside this dictionary.';
  }
  const parts: string[] = [];
  if (totals.high > 0) {
    parts.push(`${totals.high} high-risk phrase${totals.high > 1 ? 's' : ''}`);
  }
  if (totals.medium > 0) {
    parts.push(`${totals.medium} medium-risk phrase${totals.medium > 1 ? 's' : ''}`);
  }
  if (totals.safe > 0) {
    parts.push(`${totals.safe} privacy-positive phrase${totals.safe > 1 ? 's' : ''}`);
  }
  return `Detected ${parts.join(', ')} in this document, producing a weighted score of ${score}/100.`;
}

function generateResultId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `cr-${Date.now().toString(36)}-${rand}`;
}

export function analyzePolicy(rawText: string, fileName: string | null = null): AnalysisResult {
  const textLower = rawText.toLowerCase();

  const byCategory: Record<RiskCategory, FindingItem[]> = {
    high: [],
    medium: [],
    safe: [],
  };

  const categoryOrder: RiskCategory[] = ['high', 'medium', 'safe'];

  for (const catKey of categoryOrder) {
    const category = KEYWORD_DB[catKey];
    byCategory[catKey] = category.terms.map((term) => {
      const pattern = new RegExp(`\\b${escapeRegex(term.toLowerCase())}\\b`, 'g');
      const matches = textLower.match(pattern);
      const count = matches ? matches.length : 0;
      const snippets = count > 0 ? extractSnippets(rawText, term, 4) : [];

      return {
        term,
        category: catKey,
        categoryLabel: category.label,
        count,
        snippets,
        meta: TERM_METADATA[term],
      };
    });
  }

  const highTotal = byCategory.high.reduce((sum, item) => sum + item.count, 0);
  const mediumTotal = byCategory.medium.reduce((sum, item) => sum + item.count, 0);
  const safeTotal = byCategory.safe.reduce((sum, item) => sum + item.count, 0);

  const totals: AnalysisTotals = {
    high: highTotal,
    medium: mediumTotal,
    low: 0,
    safe: safeTotal,
    totalHits: highTotal + mediumTotal + safeTotal,
  };

  const baseScore = 100;
  const positiveBonusCap = 20;
  const highPenalty = totals.high * KEYWORD_DB.high.weight;
  const mediumPenalty = totals.medium * KEYWORD_DB.medium.weight;
  const positiveBonusRaw = totals.safe * KEYWORD_DB.safe.weight;
  const positiveBonus = Math.min(positiveBonusRaw, positiveBonusCap);

  const score = Math.max(0, Math.min(100, Math.round(baseScore - highPenalty - mediumPenalty + positiveBonus)));

  const breakdown: ScoreBreakdown = {
    baseScore,
    score,
    highPenalty,
    mediumPenalty,
    positiveBonusRaw,
    positiveBonus,
    positiveBonusCap,
  };

  const gradeInfo = scoreToGrade(score);
  const verdictSentence = buildVerdictSentence(totals, score);

  const orderWeight: Record<RiskCategory, number> = { high: 0, medium: 1, safe: 2 };
  const findings = [...byCategory.high, ...byCategory.medium, ...byCategory.safe]
    .filter((item) => item.count > 0)
    .sort((a, b) => orderWeight[a.category] - orderWeight[b.category] || b.count - a.count);

  return {
    id: generateResultId(),
    analyzedAt: new Date().toISOString(),
    rawText,
    fileName,
    charCount: countCharacters(rawText),
    wordCount: countWords(rawText),
    byCategory,
    findings,
    totals,
    breakdown,
    score,
    gradeInfo,
    verdictSentence,
    lowRiskNote: LOW_RISK_NOTE,
  };
}

export function formatReportText(result: AnalysisResult): string {
  const lines: string[] = [
    '========================================',
    'ClauseRadar — Privacy Policy Risk Report',
    '========================================',
    `Analyzed: ${new Date(result.analyzedAt).toLocaleString()}`,
    ...(result.fileName ? [`Document: ${result.fileName}`] : []),
    `Length: ${result.wordCount.toLocaleString()} words (${result.charCount.toLocaleString()} characters)`,
    '',
    `Score: ${result.score}/100 (Grade ${result.gradeInfo.grade})`,
    `Verdict: ${result.gradeInfo.verdict}`,
    `Summary: ${result.verdictSentence}`,
    '',
    'Score Breakdown:',
    `  Base score:      ${result.breakdown.baseScore}`,
    `  High-risk pen.: -${result.breakdown.highPenalty} (${result.totals.high} × ${KEYWORD_DB.high.weight})`,
    `  Med-risk pen.:  -${result.breakdown.mediumPenalty} (${result.totals.medium} × ${KEYWORD_DB.medium.weight})`,
    `  Positive bonus: +${result.breakdown.positiveBonus} (cap +${result.breakdown.positiveBonusCap})`,
    `  Final score:     ${result.score}/100`,
    '',
    'Category Totals:',
    `  High Risk: ${result.totals.high}`,
    `  Medium Risk: ${result.totals.medium}`,
    `  Low Risk: ${result.totals.low} (${result.lowRiskNote})`,
    `  Positive: ${result.totals.safe}`,
    '',
    'Matched Clauses:',
  ];

  if (result.findings.length === 0) {
    lines.push('  No tracked keywords were detected in this document.');
  } else {
    for (const item of result.findings) {
      lines.push(`  [${item.categoryLabel.toUpperCase()}] "${item.term}" — ×${item.count}`);
      if (item.snippets.length > 0) {
        lines.push(`    Excerpt: ${item.snippets[0]}`);
      }
    }
  }

  lines.push('');
  lines.push('Disclaimer:');
  lines.push(`  ${EDUCATIONAL_DISCLAIMER}`);
  lines.push('  100% client-side analysis — no document text left your browser.');
  lines.push('  Created by Devansh Chauhan.');

  return lines.join('\n');
}
