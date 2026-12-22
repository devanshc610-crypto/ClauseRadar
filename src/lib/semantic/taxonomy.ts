import type { PrivacyPracticeCategory } from './types';

export const MODEL_CONFIG = {
  id: 'Xenova/nli-deberta-v3-xsmall',
  upstreamId: 'cross-encoder/nli-deberta-v3-xsmall',
  architecture: 'DebertaV2ForSequenceClassification',
  dtype: 'q8' as const,
  onnxFile: 'onnx/model_quantized.onnx',
  onnxBytes: 87_246_587,
  tokenizerBytes: 8_656_551,
  approxDownloadLabel: '~92 MiB',
  license: 'Apache-2.0',
  trainingDatasets: ['MultiNLI (nyu-mll/multi_nli)', 'SNLI (stanfordnlp/snli)'] as const,
  privacyPolicyTrained: false as const,
  id2label: {
    0: 'contradiction',
    1: 'entailment',
    2: 'neutral',
  } as const,
  scoreDisclaimer:
    'Displayed values are raw uncalibrated NLI entailment/contradiction softmax scores from Xenova/nli-deberta-v3-xsmall (trained on MNLI/SNLI, not privacy policies or OPP-115). Treat them as relative model signals, not calibrated probabilities.',
} as const;

export interface PracticeTaxonomyEntry {
  key: PrivacyPracticeCategory;
  label: string;
  shortLabel: string;
  description: string;
  /** Atomic, actor-agnostic propositions affirming a risky or intrusive practice */
  riskyHypotheses: readonly string[];
  /** Atomic, actor-agnostic propositions affirming a safeguard, right, or explicit negation */
  protectiveHypotheses: readonly string[];
  /** Baseline severity if confirmed as an active risky practice */
  confirmedSeverity: 'high' | 'medium' | 'low';
  /** Plain-English guidance shown alongside findings */
  guidance: string;
  /** Explanation when category is not mentioned in the document */
  undisclosedNote: string;
}

export const PRIVACY_TAXONOMY: readonly PracticeTaxonomyEntry[] = [
  {
    key: 'first_party_collection',
    label: 'First-party data collection',
    shortLabel: 'Collection',
    description: 'Data gathered directly from the user, device, or service usage.',
    riskyHypotheses: [
      'Location data is collected.',
      'Users are tracked across websites.',
      'Precise GPS coordinates are collected continuously.',
    ],
    protectiveHypotheses: [
      'Location data is not collected.',
      'Personal data is collected only to run the account.',
      'Device diagnostics are gathered to fix bugs.',
    ],
    confirmedSeverity: 'high',
    guidance:
      'Routine first-party collection is normal for operating a service. Look for data minimization, exact data types listed, and whether collection is optional.',
    undisclosedNote:
      'Not disclosed in the analyzed clauses — this does not imply that no data is collected.',
  },
  {
    key: 'first_party_usage',
    label: 'First-party data usage',
    shortLabel: 'Data Usage',
    description: 'Purposes for which collected information is processed internally.',
    riskyHypotheses: [
      'Personal data is used for marketing.',
      'Personal data is used for targeted advertising.',
    ],
    protectiveHypotheses: [
      'Personal data is not used for marketing.',
      'Contact details are used only for billing or security alerts.',
    ],
    confirmedSeverity: 'medium',
    guidance:
      'Check whether internal usage stays aligned with the core feature you requested or expands into cross-service profiling and promotional campaigns.',
    undisclosedNote:
      'Not disclosed in the analyzed clauses — this does not imply data is unused.',
  },
  {
    key: 'third_party_sharing',
    label: 'Third-party data sharing',
    shortLabel: '3rd-Party Sharing',
    description: 'Selling, disclosing, or transferring personal data to external parties.',
    riskyHypotheses: [
      'Personal data is sold to third parties.',
      'Personal data is shared with advertisers.',
      'Personal data is disclosed to external parties.',
    ],
    protectiveHypotheses: [
      'Personal data is not sold.',
      'Personal data is not shared with advertisers.',
      'Third-party sharing is limited to vetted service providers.',
    ],
    confirmedSeverity: 'high',
    guidance:
      'Distinguish between selling/ad-network sharing and tightly scoped processors (like hosting or payments) bound by confidentiality contracts.',
    undisclosedNote:
      'Not disclosed in the analyzed clauses — absence of disclosure does not guarantee no third-party sharing occurs.',
  },
  {
    key: 'data_retention',
    label: 'Data retention',
    shortLabel: 'Retention',
    description: 'How long personal information is stored or kept after collection.',
    riskyHypotheses: [
      'Personal data is kept indefinitely.',
      'Records are retained longer when necessary.',
    ],
    protectiveHypotheses: [
      'Logs are deleted after a set number of days.',
      'Backups are retained temporarily before erasure.',
    ],
    confirmedSeverity: 'medium',
    guidance:
      'Stronger policies publish concrete retention windows (e.g. 30–90 days for logs) rather than indefinite "as long as necessary" phrasing.',
    undisclosedNote:
      'Not disclosed in the analyzed clauses — does not imply data is deleted immediately.',
  },
  {
    key: 'data_deletion',
    label: 'Data deletion',
    shortLabel: 'Deletion Rights',
    description: 'User rights and procedures to erase or remove personal data.',
    riskyHypotheses: [
      'Requests to delete personal data are refused.',
    ],
    protectiveHypotheses: [
      'Users can delete their account and personal data.',
      'Personal logs are permanently deleted.',
    ],
    confirmedSeverity: 'high',
    guidance:
      'Check whether deletion covers backups and third-party processors, and how quickly requests are fulfilled.',
    undisclosedNote:
      'Not disclosed in the analyzed clauses — does not guarantee or rule out deletion options.',
  },
  {
    key: 'user_access_control',
    label: 'User access and control',
    shortLabel: 'User Control',
    description: 'Ability to view, export, correct, or manage personal settings.',
    riskyHypotheses: [
      'Users are blocked from downloading their data.',
      'Users are prevented from viewing their profile data.',
    ],
    protectiveHypotheses: [
      'Users can access and export their personal data.',
      'Users can correct their personal information.',
      'Users may have rights to restrict data processing.',
    ],
    confirmedSeverity: 'medium',
    guidance:
      'Look for self-service controls (export/download/edit) rather than burdensome manual requests restricted to select jurisdictions.',
    undisclosedNote:
      'Not disclosed in the analyzed clauses — does not imply access controls are absent.',
  },
  {
    key: 'data_security',
    label: 'Data security',
    shortLabel: 'Security',
    description: 'Technical and organizational safeguards protecting user data.',
    riskyHypotheses: [
      'Data is sent unencrypted without protection.',
      'The company refuses responsibility for password security.',
    ],
    protectiveHypotheses: [
      'Data is encrypted.',
      'Passwords are not sent unencrypted.',
    ],
    confirmedSeverity: 'high',
    guidance:
      'Concrete standards (TLS 1.3, AES-256, independent audits, breach notification timelines) are stronger than generic "reasonable safeguards."',
    undisclosedNote:
      'Not disclosed in the analyzed clauses — absence does not prove security measures are lacking.',
  },
  {
    key: 'consent_choice',
    label: 'Consent and choice',
    shortLabel: 'Consent',
    description: 'Permission requirements, opt-in/opt-out flows, and tracking preferences.',
    riskyHypotheses: [
      'Users are tracked with no opt-out.',
    ],
    protectiveHypotheses: [
      'Users are not tracked across websites.',
      'Explicit opt-in consent is required before cookies.',
      'Users can opt out of marketing emails.',
    ],
    confirmedSeverity: 'high',
    guidance:
      'Check whether consent is genuinely optional (opt-in) for non-essential processing and whether Global Privacy Control signals are honored.',
    undisclosedNote:
      'Not disclosed in the analyzed clauses — does not imply consent mechanisms are absent.',
  },
  {
    key: 'international_transfers',
    label: 'International data transfers',
    shortLabel: 'Transfers',
    description: 'Moving or storing personal data across national borders.',
    riskyHypotheses: [
      'Personal data is transferred overseas without privacy safeguards.',
    ],
    protectiveHypotheses: [
      'Cross-border data transfers use Standard Contractual Clauses.',
    ],
    confirmedSeverity: 'medium',
    guidance:
      'Review where servers are located and whether transfers rely on recognized safeguards (e.g. SCCs, adequacy decisions, or data residency commitments).',
    undisclosedNote:
      'Not disclosed in the analyzed clauses — does not imply all data stays in one country.',
  },
  {
    key: 'policy_transparency',
    label: 'Policy transparency',
    shortLabel: 'Transparency',
    description: 'How clearly the policy discloses updates, contact info, and accountability.',
    riskyHypotheses: [
      'This privacy policy can change without notifying users.',
    ],
    protectiveHypotheses: [
      'Users are notified before privacy policy updates.',
    ],
    confirmedSeverity: 'medium',
    guidance:
      'Look for advance notice of material changes, revision history, and a direct email or Data Protection Officer contact.',
    undisclosedNote:
      'Not disclosed in the analyzed clauses — check the full policy for contact details and update terms.',
  },
] as const;

export const TAXONOMY_BY_KEY: Record<PrivacyPracticeCategory, PracticeTaxonomyEntry> =
  PRIVACY_TAXONOMY.reduce(
    (acc, entry) => {
      acc[entry.key] = entry;
      return acc;
    },
    {} as Record<PrivacyPracticeCategory, PracticeTaxonomyEntry>
  );

/**
 * Direct proposition designed for MNLI/SNLI:
 * Conditional / optional / exception-based clauses ("may", "might", "could", "if required by law",
 * "in the event of a merger", "depending on your region") strongly CONTRADICT this hypothesis.
 */
export const UNCONDITIONAL_HYPOTHESIS =
  'This definitely and unconditionally always happens with no exceptions, conditions, or legal contingencies.';
