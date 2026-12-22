/// <reference lib="webworker" />

import {
  AutoModelForSequenceClassification,
  AutoTokenizer,
  env,
} from '@huggingface/transformers';
import { analyzePolicy, countCharacters, countWords } from '../lib/analyzer';
import {
  MODEL_CONFIG,
  PRIVACY_TAXONOMY,
  UNCONDITIONAL_HYPOTHESIS,
} from '../lib/semantic/taxonomy';
import {
  aggregateSemanticResults,
  evaluateClauseRubric,
  RISK_LABELS,
  SEMANTIC_THRESHOLDS,
  softmax3,
  STANCE_LABELS,
} from '../lib/semantic/rubric';
import { DEFAULT_MAX_CLAUSES, segmentPolicyText } from '../lib/semantic/segmenter';
import type {
  CategoryMatch,
  NliScores,
  SemanticClauseFinding,
  WorkerRequest,
  WorkerResponse,
} from '../lib/semantic/types';

// Strictly client-side caching & zero local-file assumptions
env.allowLocalModels = false;
env.useBrowserCache = true;

interface LoadedEngine {
  tokenizer: Awaited<ReturnType<typeof AutoTokenizer.from_pretrained>>;
  model: Awaited<ReturnType<typeof AutoModelForSequenceClassification.from_pretrained>>;
  backend: 'webgpu' | 'wasm';
}

let enginePromise: Promise<LoadedEngine> | null = null;
let loadedEngine: LoadedEngine | null = null;
const cancelledRequests = new Set<string>();

function post(message: WorkerResponse): void {
  self.postMessage(message);
}

async function detectCachedModel(): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  try {
    const cacheNames = await caches.keys();
    for (const name of cacheNames) {
      const cache = await caches.open(name);
      const keys = await cache.keys();
      const hasOnnx = keys.some(
        (req) =>
          req.url.includes('nli-deberta-v3-xsmall') && req.url.endsWith('.onnx')
      );
      if (hasOnnx) return true;
    }
    return false;
  } catch {
    return false;
  }
}

async function selectBackend(): Promise<'webgpu' | 'wasm'> {
  try {
    const nav = self.navigator as Navigator & {
      gpu?: { requestAdapter: () => Promise<unknown | null> };
    };
    if (nav?.gpu) {
      const adapter = await nav.gpu.requestAdapter();
      if (adapter) return 'webgpu';
    }
  } catch {
    // Fallback cleanly to WASM
  }
  return 'wasm';
}

async function loadEngine(requestId: string): Promise<LoadedEngine> {
  if (loadedEngine) return loadedEngine;
  if (enginePromise) return enginePromise;

  enginePromise = (async () => {
    const preferredBackend = await selectBackend();

    const progressMap = new Map<string, { loaded: number; total: number }>();

    const onProgress = (info: {
      status?: string;
      file?: string;
      loaded?: number;
      total?: number;
      progress?: number;
    }) => {
      if (info.file && typeof info.loaded === 'number' && typeof info.total === 'number' && info.total > 0) {
        progressMap.set(info.file, { loaded: info.loaded, total: info.total });
        let loadedBytes = 0;
        let totalBytes = 0;
        for (const entry of progressMap.values()) {
          loadedBytes += entry.loaded;
          totalBytes += entry.total;
        }
        const percent = totalBytes > 0 ? Math.min(100, Math.round((loadedBytes / totalBytes) * 100)) : undefined;
        post({
          type: 'progress',
          requestId,
          progress: {
            stage: 'loading-model',
            file: info.file,
            loadedBytes,
            totalBytes,
            percent,
            message: `Downloading ${info.file} (${(loadedBytes / 1_048_576).toFixed(1)} / ${(totalBytes / 1_048_576).toFixed(1)} MiB)…`,
          },
        });
      } else if (info.status === 'ready') {
        post({
          type: 'progress',
          requestId,
          progress: {
            stage: 'initializing',
            message: 'Initializing ONNX runtime in Web Worker…',
          },
        });
      }
    };

    const tokenizer = await AutoTokenizer.from_pretrained(MODEL_CONFIG.id, {
      progress_callback: onProgress,
    });

    let backend: 'webgpu' | 'wasm' = preferredBackend;
    let model: LoadedEngine['model'];

    try {
      model = await AutoModelForSequenceClassification.from_pretrained(MODEL_CONFIG.id, {
        dtype: MODEL_CONFIG.dtype,
        device: preferredBackend,
        progress_callback: onProgress,
      });
    } catch (firstErr) {
      if (preferredBackend === 'webgpu') {
        // Retry once on WASM if WebGPU session creation fails
        backend = 'wasm';
        post({
          type: 'progress',
          requestId,
          progress: {
            stage: 'initializing',
            message: 'WebGPU unavailable for this model — switching to WebAssembly (WASM)…',
          },
        });
        model = await AutoModelForSequenceClassification.from_pretrained(MODEL_CONFIG.id, {
          dtype: MODEL_CONFIG.dtype,
          device: 'wasm',
          progress_callback: onProgress,
        });
      } else {
        throw firstErr;
      }
    }

    const loaded: LoadedEngine = { tokenizer, model, backend };
    loadedEngine = loaded;
    return loaded;
  })().catch((err) => {
    enginePromise = null;
    throw err;
  });

  return enginePromise;
}

async function runNliBatch(
  engine: LoadedEngine,
  premise: string,
  hypotheses: string[]
): Promise<NliScores[]> {
  const premises = hypotheses.map(() => premise);
  const inputs = await engine.tokenizer(premises, {
    text_pair: hypotheses,
    padding: true,
    truncation: true,
    max_length: 256,
  });

  const output = await engine.model(inputs);
  const data = output.logits.data as Float32Array;
  const results: NliScores[] = [];

  for (let i = 0; i < hypotheses.length; i++) {
    const base = i * 3;
    results.push(softmax3([data[base], data[base + 1], data[base + 2]]));
  }

  // Dispose tensors cleanly to prevent WASM/GPU memory leaks across long policies
  if (typeof output.logits.dispose === 'function') {
    output.logits.dispose();
  }
  if (inputs && typeof inputs === 'object') {
    for (const val of Object.values(inputs)) {
      if (val && typeof (val as { dispose?: () => void }).dispose === 'function') {
        (val as { dispose: () => void }).dispose();
      }
    }
  }

  return results;
}

function generateId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `sem-${Date.now().toString(36)}-${rand}`;
}

async function handleAnalyze(request: Extract<WorkerRequest, { type: 'analyze' }>): Promise<void> {
  const { requestId, text, fileName, maxClauses = DEFAULT_MAX_CLAUSES } = request;
  const startTime = performance.now();

  let engine: LoadedEngine;
  try {
    engine = await loadEngine(requestId);
  } catch (err) {
    post({
      type: 'error',
      requestId,
      stage: 'model-load',
      error:
        err instanceof Error
          ? `Could not load ${MODEL_CONFIG.id}: ${err.message}`
          : `Could not load ${MODEL_CONFIG.id}. Check network access for the initial ~92 MiB download.`,
    });
    return;
  }

  if (cancelledRequests.has(requestId)) {
    cancelledRequests.delete(requestId);
    post({ type: 'cancelled', requestId });
    return;
  }

  try {
    const cached = await detectCachedModel();
    const { clauses, truncatedCount } = segmentPolicyText(text, maxClauses);
    // Flatten all atomic risky & protective propositions for a single batched pass per clause
    const flatHypotheses: string[] = [];
    const slices: Array<{ riskyStart: number; riskyEnd: number; protStart: number; protEnd: number }> = [];
    for (const entry of PRIVACY_TAXONOMY) {
      const riskyStart = flatHypotheses.length;
      flatHypotheses.push(...entry.riskyHypotheses);
      const riskyEnd = flatHypotheses.length;
      const protStart = flatHypotheses.length;
      flatHypotheses.push(...entry.protectiveHypotheses);
      const protEnd = flatHypotheses.length;
      slices.push({ riskyStart, riskyEnd, protStart, protEnd });
    }
    const unconditionalIndex = flatHypotheses.length;
    flatHypotheses.push(UNCONDITIONAL_HYPOTHESIS);

    const pickMaxEntailment = (arr: NliScores[]): NliScores =>
      arr.reduce((best, cur) => (cur.entailment > best.entailment ? cur : best));

    const findings: SemanticClauseFinding[] = [];

    for (let i = 0; i < clauses.length; i++) {
      if (cancelledRequests.has(requestId)) {
        cancelledRequests.delete(requestId);
        post({ type: 'cancelled', requestId });
        return;
      }

      const clause = clauses[i];
      post({
        type: 'progress',
        requestId,
        progress: {
          stage: 'classifying',
          completedClauses: i,
          totalClauses: clauses.length,
          currentExcerpt: clause.text.slice(0, 96),
          percent: clauses.length > 0 ? Math.round((i / clauses.length) * 100) : 100,
          message: `Classifying clause ${i + 1} of ${clauses.length} locally (${engine.backend.toUpperCase()})…`,
        },
      });

      const allScores = await runNliBatch(engine, clause.text, flatHypotheses);
      const unconditionalScore = allScores[unconditionalIndex];

      const scoredEntries = PRIVACY_TAXONOMY.map((entry, idx) => {
        const s = slices[idx];
        const r = pickMaxEntailment(allScores.slice(s.riskyStart, s.riskyEnd));
        const p = pickMaxEntailment(allScores.slice(s.protStart, s.protEnd));
        const bestEntailment = Math.max(r.entailment, p.entailment);
        const bestNli = r.entailment >= p.entailment ? r : p;
        return { entry, r, p, bestEntailment, bestNli };
      }).sort((a, b) => b.bestEntailment - a.bestEntailment);

      const matchedEntries = scoredEntries.filter((item, rank) => {
        const minThreshold =
          rank === 0
            ? SEMANTIC_THRESHOLDS.primaryEntailmentMin
            : SEMANTIC_THRESHOLDS.secondaryEntailmentMin;
        return item.bestEntailment >= minThreshold && rank < SEMANTIC_THRESHOLDS.maxCategoriesPerClause;
      });

      const matchedCategories: CategoryMatch[] = matchedEntries.map((item) => ({
        category: item.entry.key,
        label: item.entry.label,
        score: item.bestEntailment,
        nli: item.bestNli,
      }));

      const stanceEvidence =
        matchedEntries.length > 0
          ? {
              activePractice: matchedEntries[0].r,
              protective: matchedEntries[0].p,
              conditional: unconditionalScore,
            }
          : null;

      const rubric = evaluateClauseRubric(matchedCategories, stanceEvidence);
      const primary = matchedCategories[0];

      findings.push({
        id: `clause-${clause.index}`,
        index: clause.index,
        excerpt: clause.text,
        startOffset: clause.startOffset,
        endOffset: clause.endOffset,
        heading: clause.heading,
        categories: matchedCategories,
        primaryCategory: primary ? primary.category : 'unclassified',
        primaryCategoryLabel: primary ? primary.label : 'Unclassified',
        stance: rubric.stance,
        stanceLabel: STANCE_LABELS[rubric.stance],
        riskLevel: rubric.riskLevel,
        riskLabel: RISK_LABELS[rubric.riskLevel],
        scoreDelta: rubric.scoreDelta,
        modelScore: rubric.modelScore,
        stanceScores: stanceEvidence,
        explanation: rubric.explanation,
        reason: rubric.reason,
        uncertain: rubric.uncertain,
      });
    }

    // Legacy baseline comparison (read-only call to untouched src/lib/analyzer.ts)
    const legacy = analyzePolicy(text, fileName);

    const result = aggregateSemanticResults({
      id: generateId(),
      rawText: text,
      fileName,
      charCount: countCharacters(text),
      wordCount: countWords(text),
      truncatedClauseCount: truncatedCount,
      clauses: findings,
      inferenceMs: Math.round(performance.now() - startTime),
      backend: engine.backend,
      cachedOnDevice: cached,
      baselineComparison: {
        score: legacy.score,
        grade: legacy.gradeInfo.grade,
        highHits: legacy.totals.high,
        mediumHits: legacy.totals.medium,
        safeHits: legacy.totals.safe,
        totalHits: legacy.totals.totalHits,
        note: 'Computed locally by the legacy keyword-frequency baseline (src/lib/analyzer.ts) for side-by-side comparison only.',
      },
    });

    post({ type: 'analyze-complete', requestId, result });
  } catch (err) {
    post({
      type: 'error',
      requestId,
      stage: 'inference',
      error:
        err instanceof Error
          ? `Semantic inference failed: ${err.message}`
          : 'Semantic inference failed in the browser Web Worker.',
    });
  }
}

self.addEventListener('message', (event: MessageEvent<WorkerRequest>) => {
  const req = event.data;
  if (!req) return;

  if (req.type === 'check-cache') {
    void detectCachedModel().then((cached) => post({ type: 'cache-status', cached }));
    return;
  }

  if (req.type === 'cancel') {
    cancelledRequests.add(req.requestId);
    return;
  }

  if (req.type === 'preload') {
    void loadEngine(req.requestId)
      .then((engine) => post({ type: 'preload-complete', requestId: req.requestId, backend: engine.backend }))
      .catch((err) =>
        post({
          type: 'error',
          requestId: req.requestId,
          stage: 'model-load',
          error: err instanceof Error ? err.message : 'Failed to preload model.',
        })
      );
    return;
  }

  if (req.type === 'analyze') {
    void handleAnalyze(req);
  }
});
