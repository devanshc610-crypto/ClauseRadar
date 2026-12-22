import { MODEL_CONFIG, PRIVACY_TAXONOMY, TAXONOMY_BY_KEY } from './taxonomy';
import type {
  CategoryMatch,
  CategorySummaryItem,
  ClauseStance,
  NliScores,
  PrivacyPracticeCategory,
  SemanticAnalysisResult,
  SemanticClauseFinding,
  SemanticGradeInfo,
  SemanticRiskLevel,
  SemanticScoreBreakdown,
  SemanticTotals,
  StanceEvidence,
  UndisclosedCategory,
} from './types';

export const SEMANTIC_THRESHOLDS = {
  /** Minimum entailment on EITHER the risky OR protective proposition to attach a category */
  primaryEntailmentMin: 0.42,
  /** Threshold to include secondary multi-label privacy categories */
  secondaryEntailmentMin: 0.56,
  /** Minimum NLI polarity score to classify as risky vs protective */
  stanceEntailmentMin: 0.42,
  /** Minimum lead between protective and risky signals to avoid ambiguity */
  stanceMarginMin: 0.14,
  /** Contradiction threshold against UNCONDITIONAL_HYPOTHESIS signaling conditional/optional wording */
  conditionalContradictionMin: 0.72,
  /** Maximum number of categories retained per clause */
  maxCategoriesPerClause: 3,
} as const;

export const SCORE_WEIGHTS = {
  high: -14,
  medium: -6,
  low: -2,
  safe: 4,
  safeCap: 24,
  uncertain: 0,
} as const;

export const STANCE_LABELS: Record<ClauseStance, string> = {
  confirmed_practice: 'Confirmed Practice',
  protective_commitment: 'Protective Commitment',
  conditional_ambiguous: 'Conditional / Ambiguous',
  uncertain: 'Uncertain',
};

export const RISK_LABELS: Record<SemanticRiskLevel, string> = {
  high: 'High Risk',
  medium: 'Medium Risk',
  low: 'Low Risk',
  safe: 'Protective',
  uncertain: 'Uncertain',
};

export function semanticScoreToGrade(score: number): SemanticGradeInfo {
  if (score >= 90) return { grade: 'A', verdict: 'Strong privacy commitments detected', color: 'safe' };
  if (score >= 75) return { grade: 'B', verdict: 'Generally favorable disclosures', color: 'safe' };
  if (score >= 55) return { grade: 'C', verdict: 'Mixed or conditional practices', color: 'medium' };
  if (score >= 35) return { grade: 'D', verdict: 'Notable privacy concerns detected', color: 'medium' };
  return { grade: 'F', verdict: 'High-risk data practices detected', color: 'high' };
}

/**
 * Evaluate a single clause's stance and risk level strictly from NLI model evidence.
 * `stanceEvidence.conditional.entailment` holds the derived conditional score
 * (= contradiction of UNCONDITIONAL_HYPOTHESIS).
 */
export function evaluateClauseRubric(
  categories: CategoryMatch[],
  stanceEvidence: StanceEvidence | null
): {
  stance: ClauseStance;
  riskLevel: SemanticRiskLevel;
  scoreDelta: number;
  modelScore: number;
  explanation: string;
  reason: string;
  uncertain: boolean;
} {
  if (categories.length === 0 || !stanceEvidence) {
    return {
      stance: 'uncertain',
      riskLevel: 'uncertain',
      scoreDelta: SCORE_WEIGHTS.uncertain,
      modelScore: 0,
      explanation:
        'The NLI model did not find strong enough entailment for any of the 10 tracked privacy practice categories in this excerpt.',
      reason: 'Insufficient entailment across risky and protective propositions — left neutral (0 pts).',
      uncertain: true,
    };
  }

  const primary = categories[0];
  const entry = TAXONOMY_BY_KEY[primary.category];

  const activeEnt = stanceEvidence.activePractice.entailment;
  const activeCon = stanceEvidence.activePractice.contradiction;
  const protEnt = stanceEvidence.protective.entailment;
  const protCon = stanceEvidence.protective.contradiction;
  // Derived conditional signal = contradiction of "unconditionally always happens"
  const condScore = stanceEvidence.conditional.contradiction;

  const protectiveSignal = protEnt * 0.78 + activeCon * 0.22;
  const riskySignal = activeEnt * 0.78 + protCon * 0.22;
  const signalGap = protectiveSignal - riskySignal;
  const isConditional = condScore >= SEMANTIC_THRESHOLDS.conditionalContradictionMin;

  const fmt = (n: number) => `${Math.round(n * 100)}%`;

  // Conditional/optional framing when the clause still carries a clear subject
  if (
    isConditional &&
    (activeEnt >= 0.35 || protEnt >= 0.35) &&
    // Strong unconditional denials ("We never sell...") should stay protective
    !(protEnt >= 0.72 && activeEnt < 0.25 && condScore < 0.94)
  ) {
    const leansProtective = signalGap >= 0.2 && activeEnt < 0.25;
    if (leansProtective) {
      return {
        stance: 'conditional_ambiguous',
        riskLevel: 'low',
        scoreDelta: SCORE_WEIGHTS.low,
        modelScore: Math.max(protEnt, condScore),
        explanation: `Describes a qualified or exception-based safeguard under ${entry.label.toLowerCase()}. ${entry.guidance}`,
        reason: `Protective signal (${fmt(protEnt)}) paired with conditional contradiction (${fmt(condScore)} vs. unconditional claim).`,
        uncertain: false,
      };
    }

    const level: SemanticRiskLevel =
      entry.confirmedSeverity === 'high' ? 'medium' : entry.confirmedSeverity;
    return {
      stance: 'conditional_ambiguous',
      riskLevel: level,
      scoreDelta: SCORE_WEIGHTS[level],
      modelScore: Math.max(activeEnt, condScore),
      explanation: `Describes a conditional, optional, or discretionary practice involving ${entry.label.toLowerCase()}. ${entry.guidance}`,
      reason: `Contradicts unconditional framing (${fmt(condScore)}) with risky entailment (${fmt(activeEnt)}), softened to ${RISK_LABELS[level]}.`,
      uncertain: false,
    };
  }

  // Strong protective commitment or explicit negation of a risky practice
  if (
    (protEnt >= SEMANTIC_THRESHOLDS.stanceEntailmentMin || activeCon >= 0.85) &&
    signalGap >= SEMANTIC_THRESHOLDS.stanceMarginMin
  ) {
    return {
      stance: 'protective_commitment',
      riskLevel: 'safe',
      scoreDelta: SCORE_WEIGHTS.safe,
      modelScore: Math.max(protEnt, activeCon),
      explanation: `Expresses a privacy-protective commitment or explicit negation under ${entry.label}. ${entry.guidance}`,
      reason: `Protective hypothesis entailed (${fmt(protEnt)}) and risky practice contradicted (${fmt(activeCon)} vs. risky ${fmt(activeEnt)}).`,
      uncertain: false,
    };
  }

  // Clear active risky practice affirmed by NLI
  if (
    activeEnt >= SEMANTIC_THRESHOLDS.stanceEntailmentMin &&
    -signalGap >= SEMANTIC_THRESHOLDS.stanceMarginMin
  ) {
    const level: SemanticRiskLevel = entry.confirmedSeverity;
    return {
      stance: 'confirmed_practice',
      riskLevel: level,
      scoreDelta: SCORE_WEIGHTS[level],
      modelScore: activeEnt,
      explanation: `Affirms an active practice under ${entry.label}. ${entry.guidance}`,
      reason: `Risky practice hypothesis entailed (${fmt(activeEnt)}) over protective commitment (${fmt(protEnt)}). Assigned ${RISK_LABELS[level]} (${SCORE_WEIGHTS[level]} pts).`,
      uncertain: false,
    };
  }

  // Insufficient or conflicting evidence -> explicitly Uncertain
  return {
    stance: 'uncertain',
    riskLevel: 'uncertain',
    scoreDelta: SCORE_WEIGHTS.uncertain,
    modelScore: Math.max(activeEnt, protEnt),
    explanation: `May relate to ${entry.label.toLowerCase()}, but model evidence is weak or conflicting. Review the original excerpt manually.`,
    reason: `Mixed stance signals (risky ${fmt(activeEnt)}, protective ${fmt(protEnt)}, conditional ${fmt(condScore)}). Left neutral (0 pts).`,
    uncertain: true,
  };
}

export function buildSemanticVerdictSentence(totals: SemanticTotals, score: number): string {
  if (totals.totalClauses === 0) {
    return 'No substantive policy clauses were detected for semantic evaluation.';
  }
  const parts: string[] = [];
  if (totals.high > 0) parts.push(`${totals.high} high-risk`);
  if (totals.medium > 0) parts.push(`${totals.medium} medium-risk`);
  if (totals.low > 0) parts.push(`${totals.low} low-risk`);
  if (totals.safe > 0) parts.push(`${totals.safe} protective`);
  if (totals.uncertain > 0) parts.push(`${totals.uncertain} uncertain`);
  const summary = parts.length > 0 ? parts.join(', ') : 'no classified clauses';
  return `Evaluated ${totals.totalClauses} policy ${totals.totalClauses === 1 ? 'clause' : 'clauses'} locally (${summary}), yielding an evidence-based score of ${score}/100.`;
}

export function aggregateSemanticResults(params: {
  id: string;
  rawText: string;
  fileName: string | null;
  charCount: number;
  wordCount: number;
  truncatedClauseCount: number;
  clauses: SemanticClauseFinding[];
  inferenceMs: number;
  backend: 'webgpu' | 'wasm' | 'node';
  cachedOnDevice: boolean | null;
  baselineComparison: SemanticAnalysisResult['baselineComparison'];
}): SemanticAnalysisResult {
  const { clauses } = params;

  const totals: SemanticTotals = {
    high: clauses.filter((c) => c.riskLevel === 'high').length,
    medium: clauses.filter((c) => c.riskLevel === 'medium').length,
    low: clauses.filter((c) => c.riskLevel === 'low').length,
    safe: clauses.filter((c) => c.riskLevel === 'safe').length,
    uncertain: clauses.filter((c) => c.riskLevel === 'uncertain').length,
    totalClauses: clauses.length,
    totalFindings: clauses.length,
  };

  const baseScore = 100;
  const highPenalty = totals.high * Math.abs(SCORE_WEIGHTS.high);
  const mediumPenalty = totals.medium * Math.abs(SCORE_WEIGHTS.medium);
  const lowPenalty = totals.low * Math.abs(SCORE_WEIGHTS.low);
  const protectiveBonusRaw = totals.safe * SCORE_WEIGHTS.safe;
  const protectiveBonus = Math.min(protectiveBonusRaw, SCORE_WEIGHTS.safeCap);

  const score = Math.max(
    0,
    Math.min(
      100,
      Math.round(baseScore - highPenalty - mediumPenalty - lowPenalty + protectiveBonus)
    )
  );

  const breakdown: SemanticScoreBreakdown = {
    baseScore,
    score,
    highPenalty,
    mediumPenalty,
    lowPenalty,
    protectiveBonusRaw,
    protectiveBonus,
    protectiveBonusCap: SCORE_WEIGHTS.safeCap,
  };

  const categorySummary: CategorySummaryItem[] = PRIVACY_TAXONOMY.map((entry) => {
    const matched = clauses.filter((c) =>
      c.categories.some((m) => m.category === entry.key)
    );
    return {
      category: entry.key,
      label: entry.label,
      clauseCount: matched.length,
      highCount: matched.filter((c) => c.riskLevel === 'high').length,
      mediumCount: matched.filter((c) => c.riskLevel === 'medium').length,
      lowCount: matched.filter((c) => c.riskLevel === 'low').length,
      safeCount: matched.filter((c) => c.riskLevel === 'safe').length,
      uncertainCount: matched.filter((c) => c.riskLevel === 'uncertain').length,
      disclosed: matched.length > 0,
    };
  });

  const undisclosedCategories: UndisclosedCategory[] = PRIVACY_TAXONOMY.filter(
    (entry) => !categorySummary.find((s) => s.category === entry.key)?.disclosed
  ).map((entry) => ({
    category: entry.key,
    label: entry.label,
    note: entry.undisclosedNote,
  }));

  const riskOrder: Record<SemanticRiskLevel, number> = {
    high: 0,
    medium: 1,
    low: 2,
    uncertain: 3,
    safe: 4,
  };

  const findings = [...clauses].sort(
    (a, b) => riskOrder[a.riskLevel] - riskOrder[b.riskLevel] || b.modelScore - a.modelScore
  );

  const gradeInfo = semanticScoreToGrade(score);
  const verdictSentence = buildSemanticVerdictSentence(totals, score);

  return {
    schemaVersion: 2,
    engine: 'semantic-nli',
    id: params.id,
    analyzedAt: new Date().toISOString(),
    rawText: params.rawText,
    fileName: params.fileName,
    charCount: params.charCount,
    wordCount: params.wordCount,
    truncatedClauseCount: params.truncatedClauseCount,
    clauses,
    findings,
    categorySummary,
    undisclosedCategories,
    totals,
    breakdown,
    score,
    gradeInfo,
    verdictSentence,
    inferenceMs: params.inferenceMs,
    model: {
      id: MODEL_CONFIG.id,
      upstreamId: MODEL_CONFIG.upstreamId,
      architecture: MODEL_CONFIG.architecture,
      dtype: MODEL_CONFIG.dtype,
      onnxFile: MODEL_CONFIG.onnxFile,
      approxDownloadLabel: MODEL_CONFIG.approxDownloadLabel,
      license: MODEL_CONFIG.license,
      trainingDatasets: MODEL_CONFIG.trainingDatasets,
      privacyPolicyTrained: false,
      backend: params.backend,
      cachedOnDevice: params.cachedOnDevice,
      scoreDisclaimer: MODEL_CONFIG.scoreDisclaimer,
    },
    baselineComparison: params.baselineComparison,
  };
}

export function softmax3(logits: [number, number, number]): NliScores {
  // Exact verified Xenova/nli-deberta-v3-xsmall id2label:
  // 0 = contradiction, 1 = entailment, 2 = neutral
  const max = Math.max(logits[0], logits[1], logits[2]);
  const e0 = Math.exp(logits[0] - max);
  const e1 = Math.exp(logits[1] - max);
  const e2 = Math.exp(logits[2] - max);
  const sum = e0 + e1 + e2;
  return {
    contradiction: e0 / sum,
    entailment: e1 / sum,
    neutral: e2 / sum,
  };
}

export function formatSemanticReportText(result: SemanticAnalysisResult): string {
  const lines: string[] = [
    '========================================',
    'ClauseRadar — Semantic Privacy Analysis',
    '========================================',
    `Analyzed: ${new Date(result.analyzedAt).toLocaleString()}`,
    ...(result.fileName ? [`Document: ${result.fileName}`] : []),
    `Length: ${result.wordCount.toLocaleString()} words (${result.charCount.toLocaleString()} characters)`,
    `Clauses evaluated: ${result.totals.totalClauses}${result.truncatedClauseCount > 0 ? ` (${result.truncatedClauseCount} additional clauses skipped)` : ''}`,
    `Inference time: ${(result.inferenceMs / 1000).toFixed(2)}s (${result.model.backend.toUpperCase()})`,
    '',
    `Model: ${result.model.id} (${result.model.dtype} ONNX, ${result.model.license})`,
    `Note: General NLI model trained on MNLI/SNLI — NOT trained specifically on privacy policies or OPP-115.`,
    '',
    `Score: ${result.score}/100 (Grade ${result.gradeInfo.grade})`,
    `Verdict: ${result.gradeInfo.verdict}`,
    `Summary: ${result.verdictSentence}`,
    '',
    'Score Formula Breakdown:',
    `  Base score:        ${result.breakdown.baseScore}`,
    `  High-risk penalty: -${result.breakdown.highPenalty} (${result.totals.high} × ${Math.abs(SCORE_WEIGHTS.high)})`,
    `  Med-risk penalty:  -${result.breakdown.mediumPenalty} (${result.totals.medium} × ${Math.abs(SCORE_WEIGHTS.medium)})`,
    `  Low-risk penalty:  -${result.breakdown.lowPenalty} (${result.totals.low} × ${Math.abs(SCORE_WEIGHTS.low)})`,
    `  Protective bonus:  +${result.breakdown.protectiveBonus} (raw +${result.breakdown.protectiveBonusRaw}, cap +${result.breakdown.protectiveBonusCap})`,
    `  Final score:       ${result.score}/100`,
    '',
    `Legacy Keyword Baseline (comparison only): ${result.baselineComparison.score}/100 (Grade ${result.baselineComparison.grade})`,
    '',
    'Clause-Level Findings:',
  ];

  for (const item of result.findings) {
    const cats = item.categories.map((c) => c.label).join(', ') || 'Unclassified';
    lines.push(
      `  [${item.riskLabel.toUpperCase()} | ${item.stanceLabel}] (${item.scoreDelta >= 0 ? `+${item.scoreDelta}` : item.scoreDelta} pts, raw NLI score ${Math.round(item.modelScore * 100)}%)`
    );
    lines.push(`    Categories: ${cats}`);
    lines.push(`    Excerpt: "${item.excerpt}"`);
    lines.push(`    Reason: ${item.reason}`);
  }

  if (result.undisclosedCategories.length > 0) {
    lines.push('');
    lines.push('Undisclosed Categories (absence does NOT imply the practice does not occur):');
    for (const u of result.undisclosedCategories) {
      lines.push(`  - ${u.label}: ${u.note}`);
    }
  }

  lines.push('');
  lines.push('Disclaimer:');
  lines.push(`  ${result.model.scoreDisclaimer}`);
  lines.push('  Educational / academic privacy analysis — not legal advice.');
  lines.push('  100% client-side policy text processing — zero policy text left your browser.');
  lines.push('  Created by Devansh Chauhan.');

  return lines.join('\n');
}

export const UNUSED_CATEGORIES_GUARD: PrivacyPracticeCategory[] = [];
