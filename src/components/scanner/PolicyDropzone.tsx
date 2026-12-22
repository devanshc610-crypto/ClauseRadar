import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
} from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  UploadCloud,
  FileText,
  X,
  RefreshCw,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export interface PolicyDropzoneProps {
  fileName: string | null;
  fileSize: number | null;
  isSampleLoaded: boolean;
  disabled: boolean;
  onFileLoad: (content: string, name: string, size: number) => void;
  onFileRemove: () => void;
  onLoadSample: () => void;
  onError: (message: string | null) => void;
  errorMessage: string | null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  return kb < 10 ? `${kb.toFixed(1)} KB` : `${Math.round(kb)} KB`;
}

function isAcceptedTextFile(file: File): boolean {
  return file.name.toLowerCase().endsWith('.txt') || file.type === 'text/plain';
}

export function PolicyDropzone({
  fileName,
  fileSize,
  isSampleLoaded,
  disabled,
  onFileLoad,
  onFileRemove,
  onLoadSample,
  onError,
  errorMessage,
}: PolicyDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);
  const shouldReduceMotion = useReducedMotion();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [isDragging, setIsDragging] = useState(false);

  const openFilePicker = () => {
    if (disabled) return;
    inputRef.current?.click();
  };

  const processFile = (file: File) => {
    if (disabled) return;

    if (!isAcceptedTextFile(file)) {
      onError(
        `Unsupported file "${file.name}". Please upload a plain-text (.txt) file, or paste the policy text directly below.`
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (!content.trim()) {
        onError(
          `"${file.name}" appears to be empty. Choose a .txt file containing privacy policy text.`
        );
        return;
      }
      onError(null);
      onFileLoad(content, file.name, file.size);
    };
    reader.onerror = () => {
      onError(`Could not read "${file.name}". Please try another .txt file or paste the text directly.`);
    };
    reader.readAsText(file);
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Allow re-selecting the exact same file after removal
    event.target.value = '';
    if (file) {
      processFile(file);
    }
  };

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;
    dragDepthRef.current += 1;
    setIsDragging(true);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;
    event.dataTransfer.dropEffect = 'copy';
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = 0;
    setIsDragging(false);
    if (disabled) return;

    const files = event.dataTransfer.files;
    if (!files || files.length === 0) return;

    if (files.length > 1) {
      onError('Please drop a single .txt privacy policy file at a time.');
      return;
    }

    processFile(files[0]);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openFilePicker();
    }
  };

  return (
    <div
      className={`p-4 sm:p-5 border-b border-hairline transition-colors ${
        isLight ? 'bg-[#f2ecf9]/75' : 'bg-[#090410]/70'
      }`}
    >
      <input
        ref={inputRef}
        id="policy-file-input"
        type="file"
        accept=".txt,text/plain"
        disabled={disabled}
        onChange={handleInputChange}
        className="sr-only"
        aria-label="Upload a plain text privacy policy file"
      />

      <div className="group/drop relative rounded-2xl p-[1px] overflow-hidden">
        {/* Animated gradient hairline border with rotating sweep on drag-over */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-[1px] rounded-2xl transition-opacity duration-300 ${
            isDragging ? 'opacity-100' : 'opacity-55 group-hover/drop:opacity-95'
          }`}
          style={{
            background: isDragging
              ? isLight
                ? 'linear-gradient(125deg, rgba(217,20,63,0.9), rgba(109,40,217,0.85), rgba(217,20,63,0.9))'
                : 'linear-gradient(125deg, rgba(255,46,76,0.95), rgba(192,132,252,0.9), rgba(255,46,76,0.95))'
              : isLight
                ? 'linear-gradient(125deg, rgba(217,20,63,0.38), rgba(109,40,217,0.42), rgba(217,20,63,0.32))'
                : 'linear-gradient(125deg, rgba(255,46,76,0.55), rgba(192,132,252,0.6), rgba(255,46,76,0.45))',
          }}
        />
        {isDragging && !shouldReduceMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[260%] w-[260%] -translate-x-1/2 -translate-y-1/2 opacity-90 dropzone-sweep"
            style={{
              background: isLight
                ? 'conic-gradient(from 0deg, transparent 0deg, rgba(217,20,63,0.9) 60deg, rgba(109,40,217,0.9) 120deg, transparent 180deg, transparent 360deg)'
                : 'conic-gradient(from 0deg, transparent 0deg, rgba(255,46,76,0.95) 60deg, rgba(192,132,252,0.95) 120deg, transparent 180deg, transparent 360deg)',
            }}
          />
        )}

        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled}
          aria-label="Upload or drag and drop a .txt privacy policy file"
          onClick={openFilePicker}
          onKeyDown={handleKeyDown}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`group relative rounded-[15px] px-4 py-3.5 sm:px-5 sm:py-4 transition-all duration-250 outline-none ${
            isDragging
              ? isLight
                ? 'bg-[#fff1f5]/95 shadow-[inset_0_0_24px_rgba(217,20,63,0.14),0_0_24px_rgba(109,40,217,0.15)]'
                : 'bg-[#26091c]/92 shadow-[inset_0_0_28px_rgba(255,46,76,0.25),0_0_28px_rgba(157,78,221,0.3)]'
              : isLight
                ? 'bg-white/88 hover:bg-white hover:shadow-[inset_0_0_24px_rgba(109,40,217,0.06),0_10px_24px_-14px_rgba(91,33,130,0.2)]'
                : 'bg-[#0c0614]/88 hover:bg-[#150a22]/92 hover:shadow-[inset_0_0_24px_rgba(157,78,221,0.16)]'
          } ${disabled ? 'opacity-60 pointer-events-none' : 'cursor-pointer'} focus-visible:ring-2 focus-visible:ring-[#ff2e4c] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]`}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-all duration-250 ${
                  isDragging
                    ? isLight
                      ? 'border-[#d9143f]/55 bg-[#ffe0e8] text-[#be123c] scale-105'
                      : 'border-[#ff526b]/70 bg-[#ff2e4c]/20 text-[#ff526b] scale-105'
                    : isLight
                      ? 'border-[#6d28d9]/22 bg-[#f3ecfa] text-[#6d28d9] group-hover:border-[#d9143f]/45 group-hover:text-[#d9143f]'
                      : 'border-[#c084fc]/25 bg-[#241036]/65 text-[#c084fc] group-hover:border-[#ff526b]/45 group-hover:text-[#ff526b]'
                }`}
              >
                <UploadCloud className="h-5 w-5" aria-hidden="true" />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-heading font-medium text-[var(--text)] leading-snug">
                  {isDragging ? (
                    <span className={isLight ? 'text-[#be123c]' : 'text-[#ff94a4]'}>
                      Drop your .txt policy file to load it
                    </span>
                  ) : (
                    <>
                      Drop a{' '}
                      <span
                        className={`font-mono ${isLight ? 'text-[#6d28d9]' : 'text-[#c084fc]'}`}
                      >
                        .txt
                      </span>{' '}
                      file here or{' '}
                      <span
                        className={`underline underline-offset-4 ${
                          isLight
                            ? 'text-[#d9143f] decoration-[#d9143f]/40 group-hover:decoration-[#d9143f]'
                            : 'text-[#ff526b] decoration-[#ff526b]/40 group-hover:decoration-[#ff526b]'
                        }`}
                      >
                        browse device
                      </span>
                    </>
                  )}
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Plain text (<span className="font-mono">.txt</span>) only · read locally via browser FileReader
                </p>
              </div>
            </div>

            <div
              className="flex flex-wrap items-center gap-2 sm:justify-end shrink-0"
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                disabled={disabled}
                onClick={onLoadSample}
                title="Load an optional demonstration privacy policy (does not auto-run)"
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-heading font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                  isLight
                    ? 'border-[#6d28d9]/22 bg-[#f6f1fc] text-[#4c1d95] hover:border-[#6d28d9]/45 hover:bg-[#ece3f9] hover:text-[#2e1065]'
                    : 'border-white/10 bg-white/[0.04] text-[#d8c8eb] hover:border-[#c084fc]/40 hover:bg-[#241036]/80 hover:text-white'
                }`}
              >
                <Sparkles
                  className={`h-3.5 w-3.5 ${isLight ? 'text-[#6d28d9]' : 'text-[#c084fc]'}`}
                  aria-hidden="true"
                />
                Load sample policy
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Loaded file pill + inline file validation error */}
      <AnimatePresence mode="popLayout">
        {fileName && (
          <motion.div
            key="loaded-file-pill"
            initial={shouldReduceMotion ? false : { opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs transition-colors ${
              isLight
                ? 'border-[#047857]/28 bg-[#e6fbf3]/92'
                : 'border-[#34e5a6]/28 bg-[#092018]/70'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <FileText
                className={`h-3.5 w-3.5 shrink-0 ${isLight ? 'text-[#047857]' : 'text-[#34e5a6]'}`}
                aria-hidden="true"
              />
              <span
                className={`font-mono truncate max-w-[220px] sm:max-w-[340px] ${
                  isLight ? 'text-[#064e3b]' : 'text-[#e8f8f1]'
                }`}
                title={fileName}
              >
                {fileName}
              </span>
              {typeof fileSize === 'number' && (
                <span
                  className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                    isLight
                      ? 'bg-[#047857]/10 text-[#065f46]'
                      : 'bg-white/[0.07] text-[#a99cb8]'
                  }`}
                >
                  {formatBytes(fileSize)}
                </span>
              )}
              {isSampleLoaded && (
                <span
                  className={`shrink-0 rounded-md border px-1.5 py-0.5 font-heading text-[10px] uppercase tracking-wider ${
                    isLight
                      ? 'border-[#6d28d9]/28 bg-[#ede9fe] text-[#5b21b6]'
                      : 'border-[#c084fc]/30 bg-[#9d4edd]/20 text-[#d8b4fe]'
                  }`}
                >
                  Sample
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={disabled}
                onClick={openFilePicker}
                aria-label="Replace loaded file"
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-heading transition-colors disabled:opacity-50 cursor-pointer ${
                  isLight
                    ? 'text-[#5b21b6] hover:bg-[#6d28d9]/10 hover:text-[#2e1065]'
                    : 'text-[#c084fc] hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                Replace
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={onFileRemove}
                aria-label={`Remove ${fileName}`}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-heading transition-colors disabled:opacity-50 cursor-pointer ${
                  isLight
                    ? 'text-[#4c3763] hover:bg-[#ffe0e8] hover:text-[#be123c]'
                    : 'text-[#a99cb8] hover:bg-[#ff2e4c]/18 hover:text-[#ff8598]'
                }`}
              >
                <X className="h-3 w-3" aria-hidden="true" />
                Remove
              </button>
            </div>
          </motion.div>
        )}

        {errorMessage && (
          <motion.div
            key="dropzone-error"
            role="alert"
            aria-live="polite"
            initial={shouldReduceMotion ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className={`mt-3 flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs ${
              isLight
                ? 'border-[#d9143f]/35 bg-[#fff0f3] text-[#881337]'
                : 'border-[#ff3b5c]/45 bg-[#36091a]/80 text-[#ffd5dc]'
            }`}
          >
            <AlertCircle
              className={`h-4 w-4 shrink-0 mt-0.5 ${isLight ? 'text-[#d9143f]' : 'text-[#ff3b5c]'}`}
              aria-hidden="true"
            />
            <span className="leading-relaxed">{errorMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
