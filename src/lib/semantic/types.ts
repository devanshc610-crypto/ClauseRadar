export type PrivacyPracticeCategory =
  | 'first_party_collection'
  | 'first_party_usage'
  | 'third_party_sharing'
  | 'data_retention'
  | 'data_deletion'
  | 'user_access_control'
  | 'data_security'
  | 'consent_choice'
  | 'international_transfers'
  | 'policy_transparency';

export type ClauseStance =
  | 'confirmed_practice'
  | 'protective_commitment'
  | 'conditional_ambiguous'
  | 'uncertain';

export type SemanticRiskLevel = 'high' | 'medium' | 'low' | 'safe' | 'uncertain';
export type SemanticGradeColorKey = 'safe' | 'medium' | 'high';

export interface NliScores {
  /** Raw softmax score for entailment (0–1). NOT a calibrated probability. */
  entailment: number;
  /** Raw softmax score for neutral (0–1). NOT a calibrated probability. */
  neutral: number;
  /** Raw softmax score for contradiction (0–1). NOT a calibrated probability. */
  contradiction: number;
}

export interface CategoryMatch {
  category: PrivacyPracticeCategory;
  label: string;
  /** Raw NLI entailment score (0–1), uncalibrated. */
  score: number;
  nli: NliScores;
}

export interface StanceEvidence {
  activePractice: NliScores;
  protective: NliScores;
  conditional: NliScores;
}

export interface SemanticClauseFinding {
  id: string;
  index: number;
  excerpt: string;
  startOffset: number;
  endOffset: number;
  heading: string | null;
  categories: CategoryMatch[];
  primaryCategory: PrivacyPracticeCategory | 'unclassified';
  primaryCategoryLabel: string;
  stance: ClauseStance;
  stanceLabel: string;
  riskLevel: SemanticRiskLevel;
  riskLabel: string;
  scoreDelta: number;
  /** Raw uncalibrated NLI model score supporting the classification (0–1). */
  modelScore: number;
  stanceScores: StanceEvidence | null;
  explanation: string;
  reason: string;
  uncertain: boolean;
}

export interface UndisclosedCategory {
  category: PrivacyPracticeCategory;
  label: string;
  note: string;
}

export interface CategorySummaryItem {
  category: PrivacyPracticeCategory;
  label: string;
  clauseCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  safeCount: number;
  uncertainCount: number;
  disclosed: boolean;
}

export interface SemanticTotals {
  high: number;
  medium: number;
  low: number;
  safe: number;
  uncertain: number;
  totalClauses: number;
  totalFindings: number;
}

export interface SemanticScoreBreakdown {
  baseScore: number;
  score: number;
  highPenalty: number;
  mediumPenalty: number;
  lowPenalty: number;
  protectiveBonusRaw: number;
  protectiveBonus: number;
  protectiveBonusCap: number;
}

export interface SemanticGradeInfo {
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  verdict: string;
  color: SemanticGradeColorKey;
}

export interface ModelProvenance {
  id: string;
  upstreamId: string;
  architecture: string;
  dtype: string;
  onnxFile: string;
  approxDownloadLabel: string;
  license: string;
  trainingDatasets: readonly string[];
  privacyPolicyTrained: false;
  backend: 'webgpu' | 'wasm' | 'node';
  cachedOnDevice: boolean | null;
  scoreDisclaimer: string;
}

export interface LegacyBaselineComparison {
  score: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  highHits: number;
  mediumHits: number;
  safeHits: number;
  totalHits: number;
  note: string;
}

export interface SemanticAnalysisResult {
  schemaVersion: 2;
  engine: 'semantic-nli';
  id: string;
  analyzedAt: string;
  rawText: string;
  fileName: string | null;
  charCount: number;
  wordCount: number;
  truncatedClauseCount: number;
  clauses: SemanticClauseFinding[];
  findings: SemanticClauseFinding[];
  categorySummary: CategorySummaryItem[];
  undisclosedCategories: UndisclosedCategory[];
  totals: SemanticTotals;
  breakdown: SemanticScoreBreakdown;
  score: number;
  gradeInfo: SemanticGradeInfo;
  verdictSentence: string;
  inferenceMs: number;
  model: ModelProvenance;
  baselineComparison: LegacyBaselineComparison;
}

export type SemanticScanMode = 'fast' | 'full';

export interface ModelProgressPayload {
  stage: 'loading-model' | 'initializing' | 'classifying' | 'cached';
  file?: string;
  loadedBytes?: number;
  totalBytes?: number;
  percent?: number;
  completedClauses?: number;
  totalClauses?: number;
  currentExcerpt?: string;
  etaSeconds?: number;
  clausesPerSec?: number;
  cacheHits?: number;
  message: string;
}

export interface SegmentedClause {
  index: number;
  text: string;
  startOffset: number;
  endOffset: number;
  heading: string | null;
}

export type WorkerRequest =
  | { type: 'check-cache' }
  | { type: 'preload'; requestId: string }
  | {
      type: 'analyze';
      requestId: string;
      text: string;
      fileName: string | null;
      maxClauses?: number;
    }
  | { type: 'cancel'; requestId: string };

export type WorkerResponse =
  | { type: 'cache-status'; cached: boolean }
  | { type: 'progress'; requestId: string; progress: ModelProgressPayload }
  | { type: 'preload-complete'; requestId: string; backend: 'webgpu' | 'wasm' }
  | { type: 'analyze-complete'; requestId: string; result: SemanticAnalysisResult }
  | { type: 'cancelled'; requestId: string }
  | { type: 'error'; requestId: string; error: string; stage: 'model-load' | 'inference' };
