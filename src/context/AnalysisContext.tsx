import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  checkSemanticModelCache,
  DEFAULT_MAX_CLAUSES,
  FAST_MAX_CLAUSES,
  preloadSemanticModel,
  SemanticCancelledError,
  startSemanticAnalysis,
  type ModelProgressPayload,
  type RunningSemanticTask,
  type SemanticAnalysisResult,
  type SemanticScanMode,
} from '../lib/semantic';

export type ScanStatus = 'idle' | 'scanning' | 'done' | 'error';

export interface AnalysisContextValue {
  policyText: string;
  setPolicyText: (text: string) => void;
  fileName: string | null;
  setFileName: (name: string | null) => void;
  result: SemanticAnalysisResult | null;
  status: ScanStatus;
  setStatus: (status: ScanStatus) => void;
  progress: ModelProgressPayload | null;
  error: string | null;
  clearError: () => void;
  modelCached: boolean | null;
  scanMode: SemanticScanMode;
  setScanMode: (mode: SemanticScanMode) => void;
  preloadCachedEngine: () => void;
  runSemanticScan: (
    textOverride?: string,
    fileNameOverride?: string | null
  ) => Promise<SemanticAnalysisResult | null>;
  cancelScan: () => void;
  clearAnalysis: () => void;
  hasResult: boolean;
}

const STORAGE_KEYS = {
  policyText: 'clauseradar.policyText',
  fileName: 'clauseradar.fileName',
  result: 'clauseradar.semanticResult.v2',
} as const;

function readSessionStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.sessionStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeSessionStorage<T>(key: string, value: T | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (value === null) {
      window.sessionStorage.removeItem(key);
    } else {
      window.sessionStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore storage quota or restricted-context errors
  }
}

function readValidStoredResult(): SemanticAnalysisResult | null {
  const stored = readSessionStorage<SemanticAnalysisResult | null>(STORAGE_KEYS.result, null);
  if (stored && stored.schemaVersion === 2 && stored.engine === 'semantic-nli') {
    return stored;
  }
  return null;
}

const AnalysisContext = createContext<AnalysisContextValue | null>(null);

export interface AnalysisProviderProps {
  children: ReactNode;
}

export function AnalysisProvider({ children }: AnalysisProviderProps) {
  const [policyText, setPolicyTextState] = useState<string>(() =>
    readSessionStorage<string>(STORAGE_KEYS.policyText, '')
  );
  const [fileName, setFileNameState] = useState<string | null>(() =>
    readSessionStorage<string | null>(STORAGE_KEYS.fileName, null)
  );
  const [result, setResultState] = useState<SemanticAnalysisResult | null>(() =>
    readValidStoredResult()
  );
  const [status, setStatus] = useState<ScanStatus>(() =>
    readValidStoredResult() ? 'done' : 'idle'
  );
  const [progress, setProgress] = useState<ModelProgressPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modelCached, setModelCached] = useState<boolean | null>(null);
  const [scanMode, setScanModeState] = useState<SemanticScanMode>(() => {
    if (typeof window === 'undefined') return 'fast';
    try {
      return window.localStorage.getItem('clauseradar.scanMode') === 'full' ? 'full' : 'fast';
    } catch {
      return 'fast';
    }
  });

  const activeTaskRef = useRef<RunningSemanticTask | null>(null);
  const preloadedRef = useRef(false);

  const setScanMode = useCallback((mode: SemanticScanMode) => {
    setScanModeState(mode);
    try {
      window.localStorage.setItem('clauseradar.scanMode', mode);
    } catch {
      // ignore storage errors
    }
  }, []);

  // Warm up ONNX runtime in the background ONLY if weights are already cached on disk
  const preloadCachedEngine = useCallback(() => {
    if (preloadedRef.current || modelCached !== true) return;
    preloadedRef.current = true;
    void preloadSemanticModel();
  }, [modelCached]);

  // Check whether ONNX weights are already cached in browser Cache API (non-blocking)
  useEffect(() => {
    let mounted = true;
    void checkSemanticModelCache().then((cached) => {
      if (mounted) setModelCached(cached);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Persist raw text, fileName, and semantic result strictly in client-side sessionStorage
  useEffect(() => {
    writeSessionStorage(STORAGE_KEYS.policyText, policyText || null);
  }, [policyText]);

  useEffect(() => {
    writeSessionStorage(STORAGE_KEYS.fileName, fileName);
  }, [fileName]);

  useEffect(() => {
    writeSessionStorage(STORAGE_KEYS.result, result);
  }, [result]);

  const setPolicyText = useCallback((text: string) => {
    setPolicyTextState(text);
  }, []);

  const setFileName = useCallback((name: string | null) => {
    setFileNameState(name);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const cancelScan = useCallback(() => {
    if (activeTaskRef.current) {
      activeTaskRef.current.cancel();
      activeTaskRef.current = null;
    }
    setProgress(null);
    setStatus(result ? 'done' : 'idle');
  }, [result]);

  const runSemanticScan = useCallback(
    async (
      textOverride?: string,
      fileNameOverride?: string | null
    ): Promise<SemanticAnalysisResult | null> => {
      const targetText = (textOverride !== undefined ? textOverride : policyText).trim();
      if (!targetText) return null;

      if (activeTaskRef.current) {
        return null;
      }

      const resolvedFileName = fileNameOverride !== undefined ? fileNameOverride : fileName;

      if (textOverride !== undefined) {
        setPolicyTextState(textOverride);
      }
      if (fileNameOverride !== undefined) {
        setFileNameState(fileNameOverride);
      }

      setError(null);
      setStatus('scanning');
      setProgress({
        stage: 'initializing',
        message: modelCached
          ? 'Starting cached local semantic engine…'
          : 'Preparing first-time ONNX model download (~92 MiB, cached in browser)…',
      });

      const task = startSemanticAnalysis({
        text: targetText,
        fileName: resolvedFileName,
        maxClauses: scanMode === 'fast' ? FAST_MAX_CLAUSES : DEFAULT_MAX_CLAUSES,
        onProgress: (update) => {
          setProgress(update);
        },
      });
      activeTaskRef.current = task;

      try {
        const computed = await task.promise;
        activeTaskRef.current = null;
        setResultState(computed);
        setProgress(null);
        setStatus('done');
        setModelCached(true);
        return computed;
      } catch (err) {
        activeTaskRef.current = null;
        setProgress(null);

        if (err instanceof SemanticCancelledError) {
          setStatus(result ? 'done' : 'idle');
          return null;
        }

        const msg =
          err instanceof Error
            ? err.message
            : 'Semantic analysis failed. Please try again.';
        setError(msg);
        setStatus('error');
        return null;
      }
    },
    [policyText, fileName, modelCached, result, scanMode]
  );

  const clearAnalysis = useCallback(() => {
    if (activeTaskRef.current) {
      activeTaskRef.current.cancel();
      activeTaskRef.current = null;
    }
    setPolicyTextState('');
    setFileNameState(null);
    setResultState(null);
    setProgress(null);
    setError(null);
    setStatus('idle');
  }, []);

  const value = useMemo<AnalysisContextValue>(
    () => ({
      policyText,
      setPolicyText,
      fileName,
      setFileName,
      result,
      status,
      setStatus,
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
      hasResult: result !== null,
    }),
    [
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
    ]
  );

  return <AnalysisContext.Provider value={value}>{children}</AnalysisContext.Provider>;
}

export function useAnalysis(): AnalysisContextValue {
  const ctx = useContext(AnalysisContext);
  if (!ctx) {
    throw new Error('useAnalysis must be used within an <AnalysisProvider>.');
  }
  return ctx;
}
