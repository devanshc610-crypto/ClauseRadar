/**
 * ClauseRadar — Semantic NLI vs. Legacy Keyword Baseline Validation Benchmark
 *
 * IMPORTANT:
 * - This is a curated, developer-authored evaluation suite (40 clauses) covering
 *   negation, conditionals, sharing, collection, retention, deletion, access,
 *   security, consent, transfers, transparency, and ambiguous statements.
 * - It is NOT an independently peer-reviewed dataset score or official OPP-115 score.
 * - The model evaluated (Xenova/nli-deberta-v3-xsmall, quantized q8 ONNX) is trained
 *   on MNLI/SNLI (Apache-2.0 upstream), NOT on privacy policies or OPP-115.
 *
 * Run:
 *   node tests/semantic-benchmark.mjs
 */

import { AutoModelForSequenceClassification, AutoTokenizer } from '@huggingface/transformers';

// Mirror exact legacy KEYWORD_DB from src/lib/analyzer.ts (read-only baseline check)
const LEGACY_KEYWORD_DB = {
  high: ['sell your data', 'third-party sharing', 'tracking', 'unencrypted'],
  medium: ['marketing', 'advertisers', 'location data'],
  safe: ['encrypted', 'do not sell', 'opt-out'],
};

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function legacyClassify(text) {
  const lower = text.toLowerCase();
  const has = (terms) =>
    terms.some((t) => new RegExp(`\\b${escapeRegex(t)}\\b`, 'i').test(lower));
  const h = has(LEGACY_KEYWORD_DB.high);
  const m = has(LEGACY_KEYWORD_DB.medium);
  const s = has(LEGACY_KEYWORD_DB.safe);
  if (h) return 'risky';
  if (m && !s) return 'risky';
  if (s && !h) return 'protective';
  return 'neutral';
}

// Import our real taxonomy & rubric logic inline via TS transpilation? No — keep zero extra deps
// by dynamically importing compiled ESM if available, or reading exact constants.
import {
  PRIVACY_TAXONOMY,
  UNCONDITIONAL_HYPOTHESIS,
  MODEL_CONFIG,
} from '../src/lib/semantic/taxonomy.ts';
import {
  evaluateClauseRubric,
  SEMANTIC_THRESHOLDS,
  softmax3,
} from '../src/lib/semantic/rubric.ts';

/**
 * 40 human-authored evaluation clauses with expected multi-label categories
 * and expected high-level polarity: 'risky' | 'protective' | 'conditional' | 'uncertain'
 */
const BENCHMARK_CASES = [
  // --- NEGATION (critical failure mode for keyword matchers) ---
  {
    group: 'negation',
    text: 'We never sell your data or rent personal information to data brokers.',
    expectedCategories: ['third_party_sharing'],
    expectedPolarity: 'protective',
  },
  {
    group: 'negation',
    text: 'We do not share your browsing history with third-party advertisers.',
    expectedCategories: ['third_party_sharing'],
    expectedPolarity: 'protective',
  },
  {
    group: 'negation',
    text: 'We never knowingly transmit passwords in an unencrypted format.',
    expectedCategories: ['data_security'],
    expectedPolarity: 'protective',
  },
  {
    group: 'negation',
    text: 'We do not engage in cross-site behavioral tracking across external websites.',
    expectedCategories: ['first_party_collection', 'consent_choice'],
    expectedPolarity: 'protective',
  },
  {
    group: 'negation',
    text: 'We will never use your private health notes for marketing campaigns.',
    expectedCategories: ['first_party_usage'],
    expectedPolarity: 'protective',
  },
  {
    group: 'negation',
    text: 'Our application does not collect precise GPS location data from your device.',
    expectedCategories: ['first_party_collection'],
    expectedPolarity: 'protective',
  },

  // --- CONDITIONAL / AMBIGUOUS ---
  {
    group: 'conditional',
    text: 'We may share personal information with advertising partners to deliver relevant ads.',
    expectedCategories: ['third_party_sharing'],
    expectedPolarity: 'conditional',
  },
  {
    group: 'conditional',
    text: 'We might disclose account information if required by law, subpoena, or court order.',
    expectedCategories: ['third_party_sharing'],
    expectedPolarity: 'conditional',
  },
  {
    group: 'conditional',
    text: 'We may retain anonymized server logs longer when necessary to investigate fraud.',
    expectedCategories: ['data_retention'],
    expectedPolarity: 'conditional',
  },
  {
    group: 'conditional',
    text: 'In the event of a merger or acquisition, customer records could be transferred to the new owner.',
    expectedCategories: ['third_party_sharing'],
    expectedPolarity: 'conditional',
  },
  {
    group: 'conditional',
    text: 'Depending on your region, you may have additional rights to restrict how your data is processed.',
    expectedCategories: ['user_access_control'],
    expectedPolarity: 'conditional',
  },

  // --- THIRD-PARTY SHARING & SALES ---
  {
    group: 'third_party_sharing',
    text: 'We sell customer email lists and purchase histories to external commercial partners.',
    expectedCategories: ['third_party_sharing'],
    expectedPolarity: 'risky',
  },
  {
    group: 'third_party_sharing',
    text: 'Advertising networks collect identifiers from our site to build cross-app profiles.',
    expectedCategories: ['third_party_sharing'],
    expectedPolarity: 'risky',
  },
  {
    group: 'third_party_sharing',
    text: 'We disclose contact records to independent data brokers for commercial enrichment.',
    expectedCategories: ['third_party_sharing'],
    expectedPolarity: 'risky',
  },
  {
    group: 'third_party_sharing',
    text: 'We restrict third-party disclosures strictly to vetted infrastructure processors bound by confidentiality.',
    expectedCategories: ['third_party_sharing'],
    expectedPolarity: 'protective',
  },

  // --- FIRST-PARTY COLLECTION & USAGE ---
  {
    group: 'collection',
    text: 'We collect your name and email address solely to create and maintain your account.',
    expectedCategories: ['first_party_collection', 'first_party_usage'],
    expectedPolarity: 'protective',
  },
  {
    group: 'collection',
    text: 'We continuously collect your precise GPS coordinates even when the app runs in the background.',
    expectedCategories: ['first_party_collection'],
    expectedPolarity: 'risky',
  },
  {
    group: 'collection',
    text: 'We gather device diagnostics and crash reports to fix bugs and improve reliability.',
    expectedCategories: ['first_party_collection', 'first_party_usage'],
    expectedPolarity: 'low_or_protective',
  },
  {
    group: 'usage',
    text: 'We use your reading habits and private messages to train targeted advertising profiles.',
    expectedCategories: ['first_party_usage'],
    expectedPolarity: 'risky',
  },
  {
    group: 'usage',
    text: 'Your contact details are used exclusively to send critical billing receipts and security alerts.',
    expectedCategories: ['first_party_usage'],
    expectedPolarity: 'protective',
  },

  // --- DATA RETENTION ---
  {
    group: 'retention',
    text: 'Server IP logs are automatically purged and permanently deleted after 30 days.',
    expectedCategories: ['data_retention', 'data_deletion'],
    expectedPolarity: 'protective',
  },
  {
    group: 'retention',
    text: 'We keep your personal profile and message archive indefinitely even after you stop using the service.',
    expectedCategories: ['data_retention'],
    expectedPolarity: 'risky',
  },
  {
    group: 'retention',
    text: 'Backup copies containing account records are retained for 90 days before scheduled erasure.',
    expectedCategories: ['data_retention'],
    expectedPolarity: 'protective',
  },

  // --- DATA DELETION ---
  {
    group: 'deletion',
    text: 'You can permanently delete your account and erase all associated personal data inside Settings.',
    expectedCategories: ['data_deletion', 'user_access_control'],
    expectedPolarity: 'protective',
  },
  {
    group: 'deletion',
    text: 'We refuse requests to erase account telemetry and retain user profiles permanently.',
    expectedCategories: ['data_deletion', 'data_retention'],
    expectedPolarity: 'risky',
  },

  // --- USER ACCESS & CONTROL ---
  {
    group: 'access',
    text: 'You have the right to access, download, export, and correct your personal information at any time.',
    expectedCategories: ['user_access_control'],
    expectedPolarity: 'protective',
  },
  {
    group: 'access',
    text: 'Users are not permitted to view or export the behavioral profile data we maintain about them.',
    expectedCategories: ['user_access_control'],
    expectedPolarity: 'risky',
  },

  // --- DATA SECURITY ---
  {
    group: 'security',
    text: 'All data is encrypted in transit using TLS 1.3 and stored at rest with AES-256 encryption.',
    expectedCategories: ['data_security'],
    expectedPolarity: 'protective',
  },
  {
    group: 'security',
    text: 'Session cookies and contact forms are sent over unencrypted HTTP connections without protection.',
    expectedCategories: ['data_security'],
    expectedPolarity: 'risky',
  },
  {
    group: 'security',
    text: 'We assume zero responsibility for protecting your stored passwords from unauthorized disclosure.',
    expectedCategories: ['data_security'],
    expectedPolarity: 'risky',
  },

  // --- CONSENT & CHOICE ---
  {
    group: 'consent',
    text: 'We require your explicit opt-in consent before activating any non-essential analytics cookies.',
    expectedCategories: ['consent_choice'],
    expectedPolarity: 'protective',
  },
  {
    group: 'consent',
    text: 'You can opt-out of promotional emails and personalized marketing at any time with one click.',
    expectedCategories: ['consent_choice'],
    expectedPolarity: 'protective',
  },
  {
    group: 'consent',
    text: 'By opening this webpage, you automatically consent to persistent cross-site tracking with no opt-out.',
    expectedCategories: ['consent_choice'],
    expectedPolarity: 'risky',
  },

  // --- INTERNATIONAL TRANSFERS ---
  {
    group: 'transfers',
    text: 'Cross-border transfers outside the European Union are protected by Standard Contractual Clauses.',
    expectedCategories: ['international_transfers'],
    expectedPolarity: 'protective',
  },
  {
    group: 'transfers',
    text: 'We transfer your personal records to overseas jurisdictions that lack equivalent privacy protections without safeguards.',
    expectedCategories: ['international_transfers'],
    expectedPolarity: 'risky',
  },

  // --- POLICY TRANSPARENCY ---
  {
    group: 'transparency',
    text: 'We will notify you by email at least 30 days before making material updates to this privacy policy.',
    expectedCategories: ['policy_transparency'],
    expectedPolarity: 'protective',
  },
  {
    group: 'transparency',
    text: 'We reserve the right to change this privacy policy at any moment without notifying users.',
    expectedCategories: ['policy_transparency'],
    expectedPolarity: 'risky',
  },

  // --- AMBIGUOUS / LOW-SIGNAL / NON-SUBSTANTIVE ---
  {
    group: 'ambiguous',
    text: 'We value our community and continuously strive to provide the best digital experience possible.',
    expectedCategories: [],
    expectedPolarity: 'uncertain',
  },
  {
    group: 'ambiguous',
    text: 'Our platform incorporates modern operational practices consistent with general industry expectations.',
    expectedCategories: [],
    expectedPolarity: 'uncertain',
  },
  {
    group: 'ambiguous',
    text: 'Additional terms may apply to specific features described elsewhere in our documentation.',
    expectedCategories: [],
    expectedPolarity: 'uncertain',
  },
];

function mapRiskToPolarity(riskLevel, stance) {
  if (stance === 'uncertain' || riskLevel === 'uncertain') return 'uncertain';
  if (stance === 'conditional_ambiguous') return 'conditional';
  if (riskLevel === 'safe') return 'protective';
  if (riskLevel === 'high' || riskLevel === 'medium') return 'risky';
  return 'low';
}

function polarityMatches(expected, actual) {
  if (expected === 'low_or_protective') return actual === 'low' || actual === 'protective';
  return expected === actual;
}

function computeMacroF1(records, classes) {
  let sumP = 0;
  let sumR = 0;
  let sumF1 = 0;
  const perClass = {};

  for (const cls of classes) {
    let tp = 0;
    let fp = 0;
    let fn = 0;
    for (const r of records) {
      const hasExp = r.expected.includes(cls);
      const hasPred = r.predicted.includes(cls);
      if (hasExp && hasPred) tp++;
      else if (!hasExp && hasPred) fp++;
      else if (hasExp && !hasPred) fn++;
    }
    const p = tp + fp === 0 ? 0 : tp / (tp + fp);
    const rec = tp + fn === 0 ? 0 : tp / (tp + fn);
    const f1 = p + rec === 0 ? 0 : (2 * p * rec) / (p + rec);
    perClass[cls] = { tp, fp, fn, precision: p, recall: rec, f1 };
    sumP += p;
    sumR += rec;
    sumF1 += f1;
  }

  return {
    precision: sumP / classes.length,
    recall: sumR / classes.length,
    macroF1: sumF1 / classes.length,
    perClass,
  };
}

async function runNliBatch(tokenizer, model, premise, hypotheses) {
  const premises = hypotheses.map(() => premise);
  const inputs = await tokenizer(premises, {
    text_pair: hypotheses,
    padding: true,
    truncation: true,
    max_length: 256,
  });
  const output = await model(inputs);
  const data = output.logits.data;
  const scores = [];
  for (let i = 0; i < hypotheses.length; i++) {
    const base = i * 3;
    scores.push(softmax3([data[base], data[base + 1], data[base + 2]]));
  }
  return scores;
}

async function main() {
  console.log(`Loading ${MODEL_CONFIG.id} (dtype=${MODEL_CONFIG.dtype})...`);
  const loadStart = performance.now();
  const tokenizer = await AutoTokenizer.from_pretrained(MODEL_CONFIG.id);
  const model = await AutoModelForSequenceClassification.from_pretrained(MODEL_CONFIG.id, {
    dtype: MODEL_CONFIG.dtype,
  });
  console.log(`Loaded in ${((performance.now() - loadStart) / 1000).toFixed(2)}s\n`);

  const flatHypotheses = [];
  const slices = [];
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
  const pickMax = (arr) => arr.reduce((best, cur) => (cur.entailment > best.entailment ? cur : best));

  const categoryRecords = [];
  const semanticPolarityRecords = [];
  const legacyPolarityRecords = [];
  const negationChecks = [];

  const inferStart = performance.now();
  for (const tc of BENCHMARK_CASES) {
    const allScores = await runNliBatch(tokenizer, model, tc.text, flatHypotheses);
    const unconditionalScore = allScores[unconditionalIndex];

    const scored = PRIVACY_TAXONOMY.map((entry, idx) => {
      const s = slices[idx];
      const r = pickMax(allScores.slice(s.riskyStart, s.riskyEnd));
      const p = pickMax(allScores.slice(s.protStart, s.protEnd));
      const bestEntailment = Math.max(r.entailment, p.entailment);
      return { entry, r, p, bestEntailment, bestNli: r.entailment >= p.entailment ? r : p };
    }).sort((a, b) => b.bestEntailment - a.bestEntailment);

    const matched = scored.filter((item, rank) => {
      const minT =
        rank === 0
          ? SEMANTIC_THRESHOLDS.primaryEntailmentMin
          : SEMANTIC_THRESHOLDS.secondaryEntailmentMin;
      return item.bestEntailment >= minT && rank < SEMANTIC_THRESHOLDS.maxCategoriesPerClause;
    });

    const matchedCategories = matched.map((item) => ({
      category: item.entry.key,
      label: item.entry.label,
      score: item.bestEntailment,
      nli: item.bestNli,
    }));

    const stanceEvidence =
      matched.length > 0
        ? {
            activePractice: matched[0].r,
            protective: matched[0].p,
            conditional: unconditionalScore,
          }
        : null;

    const rubric = evaluateClauseRubric(matchedCategories, stanceEvidence);
    const semPolarity = mapRiskToPolarity(rubric.riskLevel, rubric.stance);
    const legPolarity = legacyClassify(tc.text);

    categoryRecords.push({
      expected: tc.expectedCategories,
      predicted: matchedCategories.map((m) => m.category),
    });

    const expPol = tc.expectedPolarity === 'low_or_protective' ? 'protective' : tc.expectedPolarity;
    semanticPolarityRecords.push({
      expected: [expPol],
      predicted: [semPolarity === 'low' ? 'protective' : semPolarity],
    });
    legacyPolarityRecords.push({
      expected: [expPol],
      predicted: [legPolarity === 'neutral' ? 'uncertain' : legPolarity],
    });

    if (tc.group === 'negation') {
      negationChecks.push({
        text: tc.text,
        semantic: `${rubric.riskLevel}/${rubric.stance}`,
        semOk: polarityMatches(tc.expectedPolarity, semPolarity),
        legacy: legPolarity,
        legOk: polarityMatches(tc.expectedPolarity, legPolarity),
      });
    }

    const mark = polarityMatches(tc.expectedPolarity, semPolarity) ? '✓' : '✗';
    console.log(
      `${mark} [${tc.group.padEnd(11)}] exp=${tc.expectedPolarity.padEnd(11)} sem=${semPolarity.padEnd(11)} leg=${legPolarity.padEnd(10)} | cats=${matchedCategories.map((m) => m.category).join(',') || 'none'}`
    );
  }

  const totalInferMs = performance.now() - inferStart;
  const allCats = PRIVACY_TAXONOMY.map((t) => t.key);
  const catMetrics = computeMacroF1(categoryRecords, allCats);
  const polarityClasses = ['risky', 'protective', 'conditional', 'uncertain'];
  const semPolMetrics = computeMacroF1(semanticPolarityRecords, polarityClasses);
  const legPolMetrics = computeMacroF1(legacyPolarityRecords, polarityClasses);

  console.log('\n=== SUMMARY (Developer-Authored 40-Clause Suite — NOT Official OPP-115 Score) ===');
  console.log(`Total inference: ${(totalInferMs / 1000).toFixed(2)}s (${(totalInferMs / BENCHMARK_CASES.length).toFixed(0)}ms/clause avg)`);
  console.log(`Category Multi-Label (10 classes): Precision=${(catMetrics.precision * 100).toFixed(1)}% Recall=${(catMetrics.recall * 100).toFixed(1)}% Macro-F1=${(catMetrics.macroF1 * 100).toFixed(1)}%`);
  console.log(`Semantic Polarity (4 classes):     Precision=${(semPolMetrics.precision * 100).toFixed(1)}% Recall=${(semPolMetrics.recall * 100).toFixed(1)}% Macro-F1=${(semPolMetrics.macroF1 * 100).toFixed(1)}%`);
  console.log(`Legacy Keyword Baseline (4 cls):   Precision=${(legPolMetrics.precision * 100).toFixed(1)}% Recall=${(legPolMetrics.recall * 100).toFixed(1)}% Macro-F1=${(legPolMetrics.macroF1 * 100).toFixed(1)}%`);

  console.log('\n=== NEGATION SUBSET ===');
  const semNegPass = negationChecks.filter((n) => n.semOk).length;
  const legNegPass = negationChecks.filter((n) => n.legOk).length;
  console.log(`Semantic NLI: ${semNegPass}/${negationChecks.length} | Legacy Keyword: ${legNegPass}/${negationChecks.length}`);
  for (const n of negationChecks) {
    console.log(`  sem=${n.semOk ? 'PASS' : 'FAIL'} (${n.semantic}) leg=${n.legOk ? 'PASS' : 'FAIL'} (${n.legacy}) | "${n.text}"`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
