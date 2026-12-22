import type { SegmentedClause } from './types';

export const DEFAULT_MAX_CLAUSES = 60;
export const FAST_MAX_CLAUSES = 24;

const ABBREVIATIONS = [
  'e.g.',
  'i.e.',
  'etc.',
  'vs.',
  'mr.',
  'mrs.',
  'ms.',
  'dr.',
  'inc.',
  'ltd.',
  'llc.',
  'corp.',
  'co.',
  'no.',
  'u.s.',
  'u.k.',
  'e.u.',
  'sec.',
  'art.',
  'cf.',
];

function isHeadingLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (trimmed.length > 96) return false;
  if (/[.!?]$/.test(trimmed)) return false;

  // Numbered section headers like "1. Information We Collect" or "3.2 Data Security"
  if (/^(?:\d+(?:\.\d+)*\.?\s+)[A-Z]/.test(trimmed)) {
    return trimmed.split(/\s+/).length <= 12;
  }

  // Short title-case / uppercase lines without ending punctuation
  const words = trimmed.split(/\s+/);
  if (words.length <= 8 && !/[,;]/.test(trimmed)) {
    const capitalizedRatio =
      words.filter((w) => /^[A-Z0-9&/()–—-]/.test(w)).length / words.length;
    if (capitalizedRatio >= 0.7) return true;
  }

  // Markdown-style headings
  if (/^#{1,6}\s+/.test(trimmed)) return true;

  return false;
}

function endsWithAbbreviation(text: string): boolean {
  const lower = text.toLowerCase();
  return ABBREVIATIONS.some((abbr) => lower.endsWith(abbr));
}

function splitParagraphIntoSentences(paragraph: string, baseOffset: number): Array<{ text: string; start: number; end: number }> {
  const sentences: Array<{ text: string; start: number; end: number }> = [];
  let cursor = 0;

  for (let i = 0; i < paragraph.length; i++) {
    const ch = paragraph[i];
    const isBoundaryChar = ch === '.' || ch === '!' || ch === '?';
    if (!isBoundaryChar) continue;

    // Skip decimal numbers (e.g. "TLS 1.3", "30.5 days")
    const prev = paragraph[i - 1] ?? '';
    const next = paragraph[i + 1] ?? '';
    if (ch === '.' && /\d/.test(prev) && /\d/.test(next)) continue;

    // Skip ellipsis "..."
    if (ch === '.' && (prev === '.' || next === '.')) continue;

    // Require whitespace or end-of-paragraph after sentence terminator
    if (next && !/\s|["'”’)]/.test(next)) continue;

    const slice = paragraph.slice(cursor, i + 1).trim();
    if (endsWithAbbreviation(slice)) continue;

    // Include closing quote/paren if attached right after punctuation
    let end = i + 1;
    while (end < paragraph.length && /["'”’)]/.test(paragraph[end])) {
      end++;
    }

    const rawSegment = paragraph.slice(cursor, end);
    const leadingTrim = rawSegment.length - rawSegment.trimStart().length;
    const trimmed = rawSegment.trim();

    if (trimmed.length > 0) {
      sentences.push({
        text: trimmed,
        start: baseOffset + cursor + leadingTrim,
        end: baseOffset + cursor + leadingTrim + trimmed.length,
      });
    }

    cursor = end;
  }

  // Remaining tail
  const tailRaw = paragraph.slice(cursor);
  const tailLeading = tailRaw.length - tailRaw.trimStart().length;
  const tail = tailRaw.trim();
  if (tail.length > 0) {
    sentences.push({
      text: tail,
      start: baseOffset + cursor + tailLeading,
      end: baseOffset + cursor + tailLeading + tail.length,
    });
  }

  return sentences;
}

function isSubstantiveClause(text: string): boolean {
  const cleaned = text.replace(/^[-*•\u2022\d.)\s]+/, '').trim();
  if (cleaned.length < 18) return false;
  const wordCount = cleaned.split(/\s+/).filter(Boolean).length;
  if (wordCount < 4) return false;
  // Skip standalone boilerplate dates/copyrights
  if (/^(last updated|effective date|copyright|\(c\)|©)/i.test(cleaned) && wordCount <= 8) {
    return false;
  }
  // Skip bare URLs/emails
  if (/^(https?:\/\/|mailto:|www\.)\S+$/i.test(cleaned)) return false;
  return true;
}

export interface SegmentationResult {
  clauses: SegmentedClause[];
  truncatedCount: number;
}

/**
 * Splits a raw privacy policy document into clean, ordered, verbatim clauses
 * while tracking exact character offsets and the nearest section heading.
 */
export function segmentPolicyText(
  rawText: string,
  maxClauses: number = DEFAULT_MAX_CLAUSES
): SegmentationResult {
  const clauses: SegmentedClause[] = [];
  let currentHeading: string | null = null;
  let offset = 0;

  const lines = rawText.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineStart = offset;
    // Account for \r\n or \n length
    const newlineMatch = rawText.slice(lineStart + line.length).match(/^\r?\n/);
    offset = lineStart + line.length + (newlineMatch ? newlineMatch[0].length : 0);

    const trimmed = line.trim();
    if (!trimmed) continue;

    if (isHeadingLine(trimmed)) {
      currentHeading = trimmed.replace(/^#{1,6}\s+/, '').trim();
      continue;
    }

    // Strip leading bullet markers from offset calculation cleanly
    const bulletMatch = line.match(/^(\s*(?:[-*•\u2022]|\([a-z0-9]+\))\s+)/i);
    const contentStart = lineStart + (bulletMatch ? bulletMatch[0].length : 0);
    const content = bulletMatch ? line.slice(bulletMatch[0].length) : line;

    const sentences = splitParagraphIntoSentences(content, contentStart);

    for (const sentence of sentences) {
      if (!isSubstantiveClause(sentence.text)) continue;

      clauses.push({
        index: clauses.length,
        text: sentence.text,
        startOffset: sentence.start,
        endOffset: sentence.end,
        heading: currentHeading,
      });
    }
  }

  if (clauses.length > maxClauses) {
    // Stratified sampling across the entire policy so Fast scans still cover
    // top, middle, and bottom sections evenly instead of cutting off the end.
    const sampled: SegmentedClause[] = [];
    const step = clauses.length / maxClauses;
    for (let i = 0; i < maxClauses; i++) {
      const pick = clauses[Math.min(clauses.length - 1, Math.floor(i * step))];
      sampled.push({ ...pick, index: i });
    }
    return {
      clauses: sampled,
      truncatedCount: clauses.length - maxClauses,
    };
  }

  return { clauses, truncatedCount: 0 };
}
