import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useAnimation,
  useReducedMotion,
} from 'framer-motion';
import { AlertTriangle, FileCode2, RefreshCw } from 'lucide-react';
import { useAnalysis } from '../context/AnalysisContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { SAMPLE_POLICY } from '../lib/analyzer';
import {
  InspectionSidebar,
  PolicyDropzone,
  ScannerHeader,
  ScannerTelemetryBar,
  ScanningOverlay,
} from '../components/scanner';

const SAMPLE_FILENAME = 'sample-privacy-policy.txt';

export default function ScannerPage() {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const shakeControls = useAnimation();
  const { theme } = useTheme();
  const { showToast } = useToast();
  const isLight = theme === 'light';

  const {
    policyText,
    setPolicyText,
    fileName,
    setFileName,
    result,
    status,
    progress,
    error,
    clearError,
    modelCached,
    scanMode,
    setScanMode,
    preloadCachedEngine,
    runSemanticScan,
    cancelScan,
    clearAnalysis,
    hasResult,
  } = useAnalysis();

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isSubmittingRef = useRef(false);

  const [fileSize, setFileSize] = useState<number | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [dropError, setDropError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const isScanning = status === 'scanning';
  const isSampleLoaded = fileName === SAMPLE_FILENAME && policyText === SAMPLE_POLICY;
  const canClear = Boolean(policyText.length > 0 || fileName || dropError || validationError || error);

  // Silently warm up already-cached ONNX weights as soon as the user opens /scanner
  useEffect(() => {
    if (modelCached === true) {
      preloadCachedEngine();
    }
  }, [modelCached, preloadCachedEngine]);

  // Cancel cleanly if user navigates away mid-scan? No — let's keep user navigation responsive
  useEffect(() => {
    return () => {
      if (isSubmittingRef.current) {
        isSubmittingRef.current = false;
      }
    };
  }, []);

  const triggerShake = () => {
    if (shouldReduceMotion) return;
    void shakeControls.start({
      x: [0, -8, 8, -5, 5, -2, 0],
      transition: { duration: 0.4, ease: 'easeInOut' },
    });
  };

  const handleTextChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setPolicyText(event.target.value);
    if (validationError && event.target.value.trim()) {
      setValidationError(null);
    }
    if (error) clearError();
  };

  const handleFileLoad = (content: string, name: string, size: number) => {
    setPolicyText(content);
    setFileName(name);
    setFileSize(size);
    setDropError(null);
    setValidationError(null);
    if (error) clearError();
    textareaRef.current?.focus();
  };

  const handleFileRemove = () => {
    setPolicyText('');
    setFileName(null);
    setFileSize(null);
    setDropError(null);
    setValidationError(null);
    if (error) clearError();
    textareaRef.current?.focus();
  };

  const handleLoadSample = () => {
    if (isScanning) return;
    setPolicyText(SAMPLE_POLICY);
    setFileName(SAMPLE_FILENAME);
    setFileSize(null);
    setDropError(null);
    setValidationError(null);
    if (error) clearError();
    showToast('Sample policy loaded — press Analyze Policy to scan.', 'info');
    textareaRef.current?.focus();
  };

  const handleClear = () => {
    if (isScanning) return;
    clearAnalysis();
    setFileSize(null);
    setDropError(null);
    setValidationError(null);
    showToast('Draft and saved report cleared.', 'info');
    textareaRef.current?.focus();
  };

  const handleAnalyze = async () => {
    if (isSubmittingRef.current || isScanning) {
      return;
    }

    if (!policyText.trim()) {
      setValidationError(
        'Please paste a privacy policy, upload a .txt file, or load the optional sample before scanning.'
      );
      triggerShake();
      textareaRef.current?.focus();
      return;
    }

    setDropError(null);
    setValidationError(null);
    clearError();
    isSubmittingRef.current = true;

    const computed = await runSemanticScan(policyText, fileName);
    isSubmittingRef.current = false;

    if (computed) {
      navigate('/results');
    }
  };

  const handleCancel = () => {
    isSubmittingRef.current = false;
    cancelScan();
  };

  const handleTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      void handleAnalyze();
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-20 sm:pt-14 sm:pb-24 w-full">
      <ScannerHeader
        status={status}
        hasResult={hasResult}
        modelCached={modelCached}
        lastScore={result?.score ?? null}
        lastGrade={result?.gradeInfo.grade ?? null}
      />

      {/* Honest Semantic Engine Error Banner (never silently falls back to keyword matcher!) */}
      <AnimatePresence>
        {error && !isScanning && (
          <motion.div
            role="alert"
            aria-live="assertive"
            initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
            className={`mb-6 rounded-2xl border px-5 py-4 backdrop-blur-md transition-colors ${
              isLight
                ? 'border-[#b45309]/40 bg-[#fff7e6]/95 shadow-sm'
                : 'border-[#ffb020]/45 bg-[#2a1706]/88'
            }`}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertTriangle
                  className={`h-5 w-5 shrink-0 mt-0.5 ${
                    isLight ? 'text-[#b45309]' : 'text-[#ffb020]'
                  }`}
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p
                    className={`font-heading text-sm font-semibold ${
                      isLight ? 'text-[#78350f]' : 'text-[#ffe0a3]'
                    }`}
                  >
                    Semantic model analysis could not complete
                  </p>
                  <p
                    className={`text-xs leading-relaxed ${
                      isLight ? 'text-[#451a03]' : 'text-[#f4eff8]/90'
                    }`}
                  >
                    {error}
                  </p>
                  <p
                    className={`text-[11px] font-mono ${
                      isLight ? 'text-[#78350f]/80' : 'text-[#c2b5d1]'
                    }`}
                  >
                    ClauseRadar will never silently substitute keyword matching and present it as
                    semantic AI.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void handleAnalyze()}
                className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-heading font-semibold transition-colors cursor-pointer ${
                  isLight
                    ? 'border-[#b45309]/40 bg-[#fef3c7] text-[#78350f] hover:bg-[#fde68a]'
                    : 'border-[#ffb020]/45 bg-[#ffb020]/15 text-[#ffe0a3] hover:bg-[#ffb020]/25'
                }`}
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Main document workstation */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-8"
        >
          <motion.div
            animate={shakeControls}
            className="relative glass-panel-strong rounded-3xl overflow-hidden"
          >
            {/* Real-progress Web Worker scanning overlay */}
            <ScanningOverlay
              visible={isScanning}
              progress={progress}
              onCancel={handleCancel}
            />

            {/* Dropzone & optional sample trigger */}
            <PolicyDropzone
              fileName={fileName}
              fileSize={fileSize}
              isSampleLoaded={isSampleLoaded}
              disabled={isScanning}
              onFileLoad={handleFileLoad}
              onFileRemove={handleFileRemove}
              onLoadSample={handleLoadSample}
              onError={setDropError}
              errorMessage={dropError}
            />

            {/* Monospace Document Editor */}
            <div
              className={`p-4 sm:p-5 transition-colors ${
                isLight ? 'bg-[#f8f5fc]/85' : 'bg-[#06030c]/72'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <label
                  htmlFor="policy-textarea"
                  className={`inline-flex items-center gap-2 text-xs font-heading font-semibold uppercase tracking-[0.12em] ${
                    isLight ? 'text-[#4c3763]' : 'text-[#c2b5d1]'
                  }`}
                >
                  <FileCode2
                    className={`h-3.5 w-3.5 ${isLight ? 'text-[#6d28d9]' : 'text-[#c084fc]'}`}
                    aria-hidden="true"
                  />
                  Policy Document Text
                </label>

                <span className="text-[11px] font-mono text-[var(--text-faint)]">
                  {isFocused ? 'Editing locally' : 'Plain text input'}
                </span>
              </div>

              <div
                className={`relative rounded-2xl border transition-all duration-300 ${
                  validationError
                    ? isLight
                      ? 'border-[#d9143f]/75 shadow-[0_0_0_1px_rgba(217,20,63,0.22),0_0_24px_-10px_rgba(217,20,63,0.3)]'
                      : 'border-[#ff3b5c]/70 shadow-[0_0_0_1px_rgba(255,59,92,0.35),0_0_28px_-10px_rgba(255,59,92,0.5)]'
                    : isFocused
                      ? isLight
                        ? 'border-[#6d28d9]/60 shadow-[0_0_0_1px_rgba(109,40,217,0.2),0_0_28px_-12px_rgba(109,40,217,0.35),0_0_20px_-12px_rgba(217,20,63,0.25)]'
                        : 'border-[#c084fc]/60 shadow-[0_0_0_1px_rgba(192,132,252,0.28),0_0_32px_-12px_rgba(157,78,221,0.55),0_0_22px_-12px_rgba(255,46,76,0.45)]'
                      : isLight
                        ? 'border-[#6d28d9]/18 hover:border-[#6d28d9]/38'
                        : 'border-white/10 hover:border-[#c084fc]/28'
                } ${isLight ? 'bg-white/95' : 'bg-[#040207]/90'}`}
              >
                {/* Subtle corner reticles */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-2 left-2 h-3 w-3 rounded-tl-md border-t-2 border-l-2 transition-colors duration-300 ${
                    validationError
                      ? isLight
                        ? 'border-[#d9143f]'
                        : 'border-[#ff3b5c]/80'
                      : isFocused
                        ? isLight
                          ? 'border-[#d9143f]/80'
                          : 'border-[#ff526b]/85'
                        : isLight
                          ? 'border-[#6d28d9]/30'
                          : 'border-[#c084fc]/25'
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-2 right-2 h-3 w-3 rounded-tr-md border-t-2 border-r-2 transition-colors duration-300 ${
                    validationError
                      ? isLight
                        ? 'border-[#d9143f]'
                        : 'border-[#ff3b5c]/80'
                      : isFocused
                        ? isLight
                          ? 'border-[#6d28d9]/85'
                          : 'border-[#c084fc]/85'
                        : isLight
                          ? 'border-[#6d28d9]/30'
                          : 'border-[#c084fc]/25'
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute bottom-2 left-2 h-3 w-3 rounded-bl-md border-b-2 border-l-2 transition-colors duration-300 ${
                    validationError
                      ? isLight
                        ? 'border-[#d9143f]'
                        : 'border-[#ff3b5c]/80'
                      : isFocused
                        ? isLight
                          ? 'border-[#6d28d9]/85'
                          : 'border-[#c084fc]/85'
                        : isLight
                          ? 'border-[#6d28d9]/30'
                          : 'border-[#c084fc]/25'
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute bottom-2 right-2 h-3 w-3 rounded-br-md border-b-2 border-r-2 transition-colors duration-300 ${
                    validationError
                      ? isLight
                        ? 'border-[#d9143f]'
                        : 'border-[#ff3b5c]/80'
                      : isFocused
                        ? isLight
                          ? 'border-[#d9143f]/80'
                          : 'border-[#ff526b]/85'
                        : isLight
                          ? 'border-[#6d28d9]/30'
                          : 'border-[#c084fc]/25'
                  }`}
                />

                <textarea
                  ref={textareaRef}
                  id="policy-textarea"
                  value={policyText}
                  onChange={handleTextChange}
                  onKeyDown={handleTextareaKeyDown}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  disabled={isScanning}
                  spellCheck={false}
                  aria-invalid={Boolean(validationError)}
                  aria-describedby={validationError ? 'policy-validation-error' : 'policy-editor-hint'}
                  placeholder="Paste the full text of a privacy policy here (e.g. Data Collection, Third-Party Sharing, Retention, Deletion Rights & Security sections)…"
                  className={`w-full min-h-[340px] sm:min-h-[400px] resize-y rounded-2xl bg-transparent px-4 py-4 sm:px-5 sm:py-5 font-mono text-[13px] sm:text-sm leading-relaxed outline-none focus-visible:outline-none disabled:opacity-50 ${
                    isLight
                      ? 'text-[#190e24] placeholder:text-[#867599]'
                      : 'text-[#f4eff8] placeholder:text-[#665878]'
                  }`}
                />
              </div>

              {/* Validation error OR discreet hint */}
              <div className="mt-2.5 min-h-[20px]">
                <AnimatePresence mode="wait">
                  {validationError ? (
                    <motion.p
                      key="validation-error"
                      id="policy-validation-error"
                      role="alert"
                      aria-live="polite"
                      initial={shouldReduceMotion ? false : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className={`flex items-start gap-2 text-xs font-medium ${
                        isLight ? 'text-[#be123c]' : 'text-[#ff9aaa]'
                      }`}
                    >
                      <AlertTriangle
                        className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${
                          isLight ? 'text-[#d9143f]' : 'text-[#ff3b5c]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{validationError}</span>
                    </motion.p>
                  ) : (
                    <motion.p
                      key="editor-hint"
                      id="policy-editor-hint"
                      initial={false}
                      animate={{ opacity: 1 }}
                      className="text-[11px] text-[var(--text-muted)]"
                    >
                      Tip: Your draft and report persist in this tab&apos;s{' '}
                      <span
                        className={`font-mono ${isLight ? 'text-[#5b21b6]' : 'text-[#d8c8eb]'}`}
                      >
                        sessionStorage
                      </span>
                      . Press{' '}
                      <span
                        className={`font-mono ${isLight ? 'text-[#5b21b6]' : 'text-[#d8c8eb]'}`}
                      >
                        Ctrl/⌘ + Enter
                      </span>{' '}
                      to run semantic analysis.
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Live telemetry & actions bar */}
            <ScannerTelemetryBar
              text={policyText}
              canClear={canClear}
              isScanning={isScanning}
              scanMode={scanMode}
              onScanModeChange={setScanMode}
              onClear={handleClear}
              onAnalyze={() => void handleAnalyze()}
            />
          </motion.div>
        </motion.div>

        {/* Semantic engine & taxonomy sidebar */}
        <div className="lg:col-span-4">
          <InspectionSidebar modelCached={modelCached} />
        </div>
      </div>
    </section>
  );
}
